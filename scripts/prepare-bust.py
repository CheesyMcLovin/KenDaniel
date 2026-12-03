"""Builds the hero avatar from raw/wave.gif into public/hero/bust/.

    brew install ffmpeg && pip install "rembg[cpu]" opencv-python-headless pillow
    python scripts/prepare-bust.py

  idle.webp        the avatar cut out from the first frame
  smile.webp       the same with the clip's smile (used while he is pinched)
  wave.mp4/.webm   the wave, cut out: colour in the top half, transparency in the bottom half

The measurements below belong to this clip; re-measure them if the GIF changes.
"""
from __future__ import annotations

import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageSequence
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/hero/bust"
K = 3  # upscale
TOP, BOTTOM = 78 * K, 468 * K  # rows kept
VIDEO = (720, 780)
# Frame order for the wave. The clip's own order cuts his fingertips off at the left edge in places
# (frames 11-15 and 21-25), so the swing uses the frames where the whole hand shows.
RAISE = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10]
SWING = [16, 17, 18, 19, 20, 26, 27, 28, 29, 20]
ORDER = RAISE + SWING + RAISE[::-1]
# The hand moves too far between these to draw frames in between; the real frames are held instead.
FAST = {(6, 7), (7, 8), (8, 9), (9, 10), (10, 16), (10, 20)}
STEPS = 3  # output frames per clip frame: 10 -> 30 fps
SMILE = 28

frames = [np.array(f.convert("RGB")) for f in ImageSequence.Iterator(Image.open(ROOT / "raw/wave.gif"))]
sessions = {name: new_session(name) for name in ("isnet-general-use", "u2net_human_seg")}


def upscale(image):
    return cv2.resize(image, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)


def grey(image):
    return cv2.GaussianBlur(cv2.cvtColor(np.clip(image, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY), (0, 0), 2)


def flow(a, b):
    return cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(grey(a), grey(b), None)


def shift(image, field):
    ys, xs = np.mgrid[: field.shape[0], : field.shape[1]].astype(np.float32)
    return cv2.remap(image, xs + field[..., 0], ys + field[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def clean(i: int):
    """Upscale a frame and average in its motion-aligned neighbours, which removes the GIF dithering."""
    base = upscale(frames[i]).astype(np.float32)
    total, weight = base.copy(), np.ones(base.shape[:2], np.float32)
    for j in (i - 2, i - 1, i + 1, i + 2):
        if not 0 <= j < len(frames):
            continue
        other = upscale(frames[j])
        moved = shift(other, flow(base, other)).astype(np.float32)
        w = np.exp(-((cv2.GaussianBlur(np.abs(moved - base).mean(2), (0, 0), 3) / 7) ** 2))
        total += moved * w[..., None]
        weight += w
    mean = total / weight[..., None]
    return np.clip(mean + 0.6 * (mean - cv2.GaussianBlur(mean, (0, 0), 2.2)), 0, 255)


def matte(image, model: str):
    # Lift the shadows so the dark gown separates from the near-black backdrop.
    lifted = (255 * (image / 255) ** 0.5).astype(np.uint8)
    return np.array(remove(Image.fromarray(lifted), session=sessions[model], only_mask=True)).astype(np.float32) / 255


def shrink(alpha, px: int):
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * px + 1, 2 * px + 1))
    return cv2.GaussianBlur(cv2.erode(alpha, kernel), (0, 0), 1.2)


def bleed(image, alpha, solid=0.97):
    """Replace edge colours, which still hold some backdrop, with the nearest fully opaque colour."""
    holes = (alpha < solid).astype(np.uint8)
    _, labels = cv2.distanceTransformWithLabels(holes, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    lookup = np.zeros((labels.max() + 1, 3), np.float32)
    lookup[labels[holes == 0]] = image[holes == 0]
    return np.where(holes[..., None] == 1, cv2.GaussianBlur(lookup[labels], (0, 0), 1.5), image)


def cutout(i: int):
    """(colour, alpha) of one frame: one model is better at loose hair, the other at everything else."""
    image = clean(i)
    solid = matte(image, "u2net_human_seg")
    hair = shrink(matte(image, "isnet-general-use"), 1)
    hair[:, : 100 * K] = hair[:, 270 * K :] = hair[250 * K :] = 0
    inner = shrink(solid, 7)
    alpha = np.where(np.arange(len(solid))[:, None] < 250 * K, np.maximum(hair, inner), shrink(solid, 3))
    alpha[:, : 100 * K] = shrink(solid, 3)[:, : 100 * K]
    # The models keep slivers of dark backdrop between the fingers; tint them like shaded skin.
    skin = np.zeros(alpha.shape, np.uint8)
    region = image[: 340 * K, : 118 * K]
    skin[: 340 * K, : 118 * K] = (region[..., 0] > 105) & (region[..., 0] - region[..., 2] > 22)
    closed = cv2.morphologyEx(skin, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (27, 27)))
    gap = cv2.GaussianBlur(((closed == 1) & (image.max(2) < 100)).astype(np.float32), (0, 0), 1.5)[..., None]
    near = cv2.GaussianBlur(image * skin[..., None], (0, 0), 9) / (cv2.GaussianBlur(skin.astype(np.float32), (0, 0), 9)[..., None] + 1e-3)
    image = image * (1 - gap) + near * 0.78 * gap
    return bleed(image, alpha)[TOP:BOTTOM].astype(np.float32), alpha[TOP:BOTTOM].astype(np.float32)


def save(name: str, image, alpha):
    rgba = np.dstack([np.clip(image, 0, 255), np.clip(alpha, 0, 1) * 255]).round().astype(np.uint8)
    Image.fromarray(rgba).save(OUT / name, quality=88, method=6)


OUT.mkdir(parents=True, exist_ok=True)
layers = {i: cutout(i) for i in sorted({*ORDER, SMILE})}

idle, idle_alpha = layers[0]
save("idle.webp", idle, idle_alpha)

# Smile: line the smiling face up with the idle one, then take only the mouth area.
h, w = idle_alpha.shape
face = np.zeros((h, w), np.uint8)
cv2.ellipse(face, (555, 330), (125, 150), 0, 0, 360, 255, -1)
warp = np.float32([[1, 0, 30], [0, 1, 0]])
_, warp = cv2.findTransformECC(
    grey(idle), grey(layers[SMILE][0]), warp, cv2.MOTION_EUCLIDEAN, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6), face, 9)
aligned = cv2.warpAffine(layers[SMILE][0], warp, (w, h), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP)
mouth = np.zeros((h, w), np.float32)
cv2.ellipse(mouth, (560, 440), (84, 56), 0, 0, 360, 1, -1)
mouth = cv2.GaussianBlur(mouth, (0, 0), 14)[..., None]
save("smile.webp", idle * (1 - mouth) + aligned * mouth, idle_alpha)

# Wave: in-between frames come from optical flow; where it disagrees, the nearer real frame is used.
small = {i: np.dstack([cv2.resize(c, VIDEO, interpolation=cv2.INTER_AREA), 255 * cv2.resize(a, VIDEO, interpolation=cv2.INTER_AREA)]) for i, (c, a) in layers.items()}


def between(a, b, t: float):
    ab, ba = flow(a[..., :3] * (a[..., 3:] / 255), b[..., :3] * (b[..., 3:] / 255)), flow(
        b[..., :3] * (b[..., 3:] / 255), a[..., :3] * (a[..., 3:] / 255))
    from_a, from_b = shift(a, -t * ab), shift(b, -(1 - t) * ba)
    error = cv2.GaussianBlur(np.abs(from_a - from_b).mean(2), (0, 0), 4)[..., None]
    near = from_a if t < 0.5 else from_b
    trust = np.exp(-((error / 10) ** 2))
    return (from_a * (1 - t) + from_b * t) * trust + near * (1 - trust)


sequence = []
for a, b in zip(ORDER, ORDER[1:]):
    if (a, b) in FAST or (b, a) in FAST:
        sequence += [small[a]] * 2
        continue
    sequence += [small[a]] + [between(small[a], small[b], k / STEPS) for k in range(1, STEPS)]
sequence.append(small[ORDER[-1]])

raw = b"".join(
    np.vstack([np.clip(f[..., :3], 0, 255), np.repeat(np.clip(f[..., 3:], 0, 255), 3, 2)]).round().astype(np.uint8).tobytes() for f in sequence)
for name, codec in {
    "wave.mp4": ["-c:v", "libx264", "-preset", "slow", "-crf", "20", "-movflags", "+faststart"],
    "wave.webm": ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "28", "-row-mt", "1"],
}.items():
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{VIDEO[0]}x{VIDEO[1] * 2}", "-r", "30", "-i", "-",
         "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
         "-color_trc", "bt709", "-color_range", "tv", *codec, str(OUT / name)], input=raw, check=True)

for file in sorted(OUT.iterdir()):
    print(file.name, file.stat().st_size // 1024, "KB")
print(len(sequence), "wave frames")
