"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { bustFragment, bustVertex } from "./shaders";
import type { BustState } from "./state";

const SEGMENTS: [number, number] = [120, 130];
const FADE_S = 0.15;
/** Skin snaps back quickly with a small jiggle. */
const STIFFNESS = 260;
const DAMPING = 16;
const BLINK_S = 0.16;

interface BustSceneProps {
  state: RefObject<BustState>;
  video: RefObject<HTMLVideoElement | null>;
  onReady: () => void;
}

function prepare(texture: THREE.Texture) {
  // Colours pass through untouched: the canvas is `linear` + `flat` and the shader writes raw texels.
  texture.colorSpace = THREE.NoColorSpace;
  texture.premultiplyAlpha = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  return texture;
}

/** Eyelid closure for a blink started `t` seconds ago: quick close, slightly slower open. */
function blinkAmount(t: number) {
  if (t < 0 || t > BLINK_S) return 0;
  return t < 0.06 ? t / 0.06 : 1 - (t - 0.06) / (BLINK_S - 0.06);
}

function BustPlane({ state, video, onReady }: BustSceneProps) {
  // Default orthographic camera: one world unit is one CSS pixel, so pulls are in px.
  const { viewport, invalidate } = useThree();
  const loaded = useRef(false);
  const readySent = useRef(false);

  const geometry = useMemo(
    () => new THREE.PlaneGeometry(viewport.width, viewport.height, SEGMENTS[0], SEGMENTS[1]),
    [viewport.width, viewport.height],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: bustVertex,
        fragmentShader: bustFragment,
        transparent: true,
        premultipliedAlpha: true,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uIdle: { value: null },
          uSmiling: { value: null },
          uVideo: { value: null },
          uMix: { value: 0 },
          uSize: { value: new THREE.Vector2(1, 1) },
          uSquint: { value: 0 },
          uPinch: { value: 0 },
          uGrab: { value: new THREE.Vector2(0.5, 0.6) },
          uPull: { value: new THREE.Vector2(0, 0) },
          uRadius: { value: 0.055 },
        },
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    material.uniforms.uSize.value.set(viewport.width, viewport.height);
    invalidate();
  }, [material, viewport.width, viewport.height, invalidate]);

  useEffect(() => {
    let cancelled = false;
    let textures: THREE.Texture[] = [];
    const loader = new THREE.TextureLoader();
    Promise.all([loader.loadAsync("/hero/bust/idle.webp"), loader.loadAsync("/hero/bust/smile.webp")])
      .then((result) => {
        if (cancelled) return result.forEach((texture) => texture.dispose());
        textures = result.map(prepare);
        [material.uniforms.uIdle.value, material.uniforms.uSmiling.value] = textures;
        loaded.current = true;
        invalidate();
      })
      // The still <img> stays visible.
      .catch(() => {});
    const videoTexture = video.current && new THREE.VideoTexture(video.current);
    if (videoTexture) {
      videoTexture.colorSpace = THREE.NoColorSpace;
      videoTexture.generateMipmaps = false;
      material.uniforms.uVideo.value = videoTexture;
    }
    return () => {
      cancelled = true;
      videoTexture?.dispose();
      loaded.current = false;
      textures.forEach((texture) => texture.dispose());
    };
  }, [material, video, invalidate]);

  useFrame((_, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 1 / 30);
    const u = material.uniforms;

    const mixTarget = s.waving ? 1 : 0;
    const step = dt / FADE_S;
    s.mix = mixTarget > s.mix ? Math.min(mixTarget, s.mix + step) : Math.max(mixTarget, s.mix - step);

    // Pinch reaction builds while pulling (stronger the further you pull), then fades after release.
    const pinchTarget = s.dragging ? Math.min(1, 0.35 + Math.hypot(...s.pull) / 70) : 0;
    if (s.pinch !== pinchTarget) {
      const rising = pinchTarget > s.pinch;
      const step = dt / (rising ? 0.12 : 0.7);
      s.pinch = rising ? Math.min(pinchTarget, s.pinch + step) : Math.max(pinchTarget, s.pinch - step);
    }

    // Released pull: damped spring back to rest.
    const springing = s.pull[0] !== 0 || s.pull[1] !== 0 || s.velocity[0] !== 0 || s.velocity[1] !== 0;
    if (!s.dragging && springing) {
      if (!s.lively) {
        s.pull = [0, 0];
        s.velocity = [0, 0];
      } else {
        for (const i of [0, 1] as const) {
          s.velocity[i] += (-STIFFNESS * s.pull[i] - DAMPING * s.velocity[i]) * dt;
          s.pull[i] += s.velocity[i] * dt;
        }
        if (Math.hypot(...s.pull) < 0.05 && Math.hypot(...s.velocity) < 0.5) {
          s.pull = [0, 0];
          s.velocity = [0, 0];
        }
      }
    }

    const blinkT = (performance.now() - s.blinkStart) / 1000;

    u.uMix.value = s.mix;
    u.uSquint.value = Math.max(0.9 * blinkAmount(blinkT), 0.85 * s.pinch);
    u.uPinch.value = s.pinch;
    u.uGrab.value.set(s.grab[0], s.grab[1]);
    u.uPull.value.set(s.pull[0], s.pull[1]);

    if (!readySent.current && loaded.current) {
      readySent.current = true;
      // Hand over from the <img> placeholder once this frame is on screen.
      requestAnimationFrame(onReady);
    }

    const busy =
      s.dragging ||
      s.waving ||
      springing ||
      s.mix !== mixTarget ||
      s.pinch !== pinchTarget ||
      (blinkT >= 0 && blinkT <= BLINK_S);
    if (busy && s.onScreen) invalidate();
  });

  return <mesh geometry={geometry} material={material} />;
}

export default function BustScene(props: BustSceneProps) {
  return (
    <Canvas
      orthographic
      linear
      flat
      frameloop="demand"
      dpr={[1, 2]}
      // Measure the layout size; the entrance animation scales the avatar while this mounts.
      resize={{ offsetSize: true }}
      gl={{ alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      onCreated={({ invalidate }) => {
        props.state.current.invalidate = invalidate;
      }}
    >
      <BustPlane {...props} />
    </Canvas>
  );
}
