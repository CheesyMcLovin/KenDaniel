"""Builds the trophy shelf's clay trophies from raw/trophies/ into public/trophies/.

    pip install "rembg[cpu]" pillow
    python scripts/prepare-trophies.py

Put one image per tier in raw/trophies/, named after its shape: star.png (legendary), cup.png (epic),
shield.png (rare), medal.png (common). Each is cut out of its background, trimmed, fitted into
512x512 standing on the bottom edge and saved as public/trophies/<shape>.webp. The script then
rewrites components/certifications/trophy-assets.ts so the shelf uses the images instead of the SVG
stand-ins; a missing shape keeps its stand-in.
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw/trophies"
OUT = ROOT / "public/trophies"
MANIFEST = ROOT / "components/certifications/trophy-assets.ts"
SIZE = 512
TIERS = {"legendary": "star", "epic": "cup", "rare": "shield", "common": "medal"}


def cut_out(path: Path, session) -> Image.Image:
    image = remove(Image.open(path).convert("RGBA"), session=session)
    # Drop the faint halo rembg leaves, then trim to what is left.
    alpha = image.getchannel("A").point(lambda a: 0 if a < 12 else a)
    image.putalpha(alpha)
    box = alpha.getbbox()
    if not box:
        raise SystemExit(f"{path.name}: nothing left after removing the background")
    return image.crop(box)


def fit(image: Image.Image) -> Image.Image:
    """Scales into SIZE x SIZE, centred horizontally and standing on the bottom edge."""
    scale = min(SIZE / image.width, SIZE / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE))
    canvas.paste(image, ((SIZE - image.width) // 2, SIZE - image.height), image)
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    session = new_session("isnet-general-use")
    found: dict[str, str] = {}
    for tier, shape in TIERS.items():
        source = next((p for p in RAW.glob(f"{shape}.*") if p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}), None)
        if source is None:
            print(f"skip {shape}: no raw/trophies/{shape}.png")
            continue
        target = OUT / f"{shape}.webp"
        fit(cut_out(source, session)).save(target, "WEBP", quality=88, method=6)
        found[tier] = f"/trophies/{shape}.webp"
        print(f"{source.name} -> {target.relative_to(ROOT)}")

    entries = "".join(f'\n  {tier}: "{src}",' for tier, src in found.items())
    MANIFEST.write_text(
        'import type { CertTier } from "@/content/certifications";\n\n'
        "/**\n"
        " * Clay trophy images that exist in /public/trophies. scripts/prepare-trophies.py rewrites this list;\n"
        " * a tier missing here is drawn with its SVG fallback instead.\n"
        " */\n"
        f"export const TROPHY_IMAGES: Partial<Record<CertTier, string>> = {{{entries}{chr(10) if entries else ''}}};\n"
    )
    print(f"updated {MANIFEST.relative_to(ROOT)} ({len(found)} of 4 images)")


if __name__ == "__main__":
    main()
