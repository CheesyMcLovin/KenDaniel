"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { createBustState, type BustState } from "./bust/state";
import styles from "./bust/bust.module.css";

// three + R3F only load in the browser, after the hero has painted the placeholder image.
const BustScene = dynamic(() => import("./bust/BustScene"), { ssr: false });

/** Face area in the bust box's UV (y up). Pulls only start inside it. */
const FACE = { x: 0.514, y: 0.675, rx: 0.15, ry: 0.16 };
/** Pull limit (px): the skin resists more the further it goes, like a rubber band. */
const PULL_MAX = 100;
/** Pull distance (px) at which he says "ouch!". */
const OUCH_AT = 30;
/** Drag distance (px) at which the skin slips out of your fingers and snaps back. */
const SLIP_AT = 230;
/** He waves by himself this often. */
const WAVE_EVERY_MS = 10_000;
const FIRST_WAVE_MS = 1800;
const LONG_PRESS_MS = 250;
const TIP_KEY = "bust-pull-tip-shown";

interface InteractiveBustProps {
  /** Increment to play the wave (the "say hi" pill). Works under reduced motion too. */
  waveSignal: number;
  reducedMotion: boolean;
}

function rubberBand(dx: number, dy: number): [number, number] {
  const length = Math.hypot(dx, dy);
  if (length === 0) return [0, 0];
  const k = (PULL_MAX * Math.tanh(length / PULL_MAX)) / length;
  return [dx * k, -dy * k];
}

/**
 * The hero's avatar. He waves every 10 seconds (a cut-out video), blinks, and reacts when his face is
 * pinched (stretch, squint, blush, "ouch!"). Without WebGL he is a still image. Never captures the
 * wheel, and touch swipes scroll the page.
 */
export function InteractiveBust({ waveSignal, reducedMotion }: InteractiveBustProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const state = useRef<BustState>(createBustState());
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [tip, setTip] = useState(false);
  const [ouch, setOuch] = useState(false);
  const ouchTimer = useRef(0);
  const dragStart = useRef<[number, number]>([0, 0]);

  state.current.lively = !reducedMotion;
  const canPull = Boolean(webgl && sceneReady);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      setWebgl(Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
    return () => window.clearTimeout(ouchTimer.current);
  }, []);

  // Render only while on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => {
      state.current.onScreen = entry.isIntersecting;
      if (entry.isIntersecting) state.current.invalidate();
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  // Attach the clip after mount so it doesn't compete with the hero's first paint.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    for (const type of ["webm", "mp4"]) {
      const source = document.createElement("source");
      source.src = `/hero/bust/wave.${type}`;
      source.type = `video/${type}`;
      video.appendChild(source);
    }
    video.load();
    const onEnded = () => {
      state.current.waving = false;
      state.current.invalidate();
    };
    video.addEventListener("ended", onEnded);
    return () => {
      video.removeEventListener("ended", onEnded);
      video.pause();
      video.replaceChildren();
      video.load();
    };
  }, []);

  const wave = useCallback(() => {
    const video = videoRef.current;
    const s = state.current;
    if (!video || !sceneReady || s.waving || s.dragging) return;
    video.currentTime = 0;
    video
      .play()
      .then(() => {
        s.waving = true;
        s.invalidate();
      })
      // Autoplay blocked: he stays still.
      .catch(() => {});
  }, [sceneReady]);

  // Wave once, then every 10 seconds while he can be seen.
  useEffect(() => {
    if (!sceneReady || reducedMotion) return;
    // The first wave waits for the opening (he comes into focus, then the text) to finish.
    const first = window.setTimeout(wave, FIRST_WAVE_MS);
    const id = window.setInterval(() => {
      if (state.current.onScreen && !document.hidden) wave();
    }, WAVE_EVERY_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [sceneReady, reducedMotion, wave]);

  // The "say hi" pill. Only a new click counts, not `wave` changing identity.
  const lastSignal = useRef(waveSignal);
  useEffect(() => {
    if (waveSignal === lastSignal.current) return;
    lastSignal.current = waveSignal;
    wave();
  }, [waveSignal, wave]);

  // Natural blinks every 3-6s.
  useEffect(() => {
    if (!sceneReady || reducedMotion) return;
    let timer = 0;
    function schedule() {
      timer = window.setTimeout(() => {
        const s = state.current;
        if (!s.waving && !s.dragging && s.onScreen) {
          s.blinkStart = performance.now();
          s.invalidate();
        }
        schedule();
      }, 3000 + Math.random() * 3000);
    }
    schedule();
    return () => window.clearTimeout(timer);
  }, [sceneReady, reducedMotion]);

  function uvAt(clientX: number, clientY: number): [number, number] {
    const r = rootRef.current!.getBoundingClientRect();
    return [(clientX - r.left) / r.width, 1 - (clientY - r.top) / r.height];
  }
  /** Whether a pinch can start here; not while he waves. */
  function inFace([u, v]: [number, number]) {
    if (state.current.waving) return false;
    return ((u - FACE.x) / FACE.rx) ** 2 + ((v - FACE.y) / FACE.ry) ** 2 <= 1;
  }
  function beginPull(clientX: number, clientY: number) {
    const s = state.current;
    s.dragging = true;
    s.grab = uvAt(clientX, clientY);
    s.velocity = [0, 0];
    dragStart.current = [clientX - s.pull[0], clientY + s.pull[1]];
    setTip(false);
    window.clearTimeout(ouchTimer.current);
    s.invalidate();
  }
  function movePull(clientX: number, clientY: number) {
    const s = state.current;
    const dx = clientX - dragStart.current[0];
    const dy = clientY - dragStart.current[1];
    s.pull = rubberBand(dx, dy);
    if (Math.hypot(...s.pull) > OUCH_AT) setOuch(true);
    // Pulled too far: the skin slips free and springs back on its own.
    if (Math.hypot(dx, dy) > SLIP_AT) {
      endPull();
      rootRef.current?.style.removeProperty("cursor");
      return;
    }
    s.invalidate();
  }
  function endPull() {
    const s = state.current;
    if (!s.dragging) return;
    s.dragging = false;
    ouchTimer.current = window.setTimeout(() => setOuch(false), 900);
    s.invalidate();
  }

  // Mouse/pen: pointer-down on the face drags. The wheel is never touched, so it always scrolls the page.
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return;
    if (state.current.dragging) return movePull(e.clientX, e.clientY);
    const over = canPull && inFace(uvAt(e.clientX, e.clientY));
    e.currentTarget.style.cursor = over ? "grab" : "";
    if (over) {
      try {
        if (!sessionStorage.getItem(TIP_KEY)) {
          sessionStorage.setItem(TIP_KEY, "1");
          setTip(true);
          window.setTimeout(() => setTip(false), 2500);
        }
      } catch {
        // Storage blocked: skip the one-time tip.
      }
    }
  }
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch" || e.button !== 0 || !canPull || !inFace(uvAt(e.clientX, e.clientY))) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.cursor = "grabbing";
    beginPull(e.clientX, e.clientY);
  }
  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return;
    e.currentTarget.style.cursor = "";
    endPull();
  }

  // Touch: swipes scroll the page (touch-action: pan-y); a 250ms long-press on the face starts a pull.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let timer = 0;
    let start: [number, number] | null = null;

    function reset() {
      window.clearTimeout(timer);
      start = null;
      root!.style.touchAction = "";
      root!.removeAttribute("data-lenis-prevent-touch");
    }
    function onStart(e: TouchEvent) {
      if (e.touches.length !== 1 || !canPull) return;
      const t = e.touches[0];
      if (!inFace(uvAt(t.clientX, t.clientY))) return;
      start = [t.clientX, t.clientY];
      timer = window.setTimeout(() => {
        // For this gesture only: the browser and the smooth-scroll library leave the drag to the pull.
        root!.style.touchAction = "none";
        root!.setAttribute("data-lenis-prevent-touch", "");
        beginPull(start![0], start![1]);
      }, LONG_PRESS_MS);
    }
    function onMove(e: TouchEvent) {
      const t = e.touches[0];
      if (state.current.dragging) {
        // Cancelable because no scroll started during the long-press; stops the page scrolling mid-pull.
        e.preventDefault();
        movePull(t.clientX, t.clientY);
      } else if (start && Math.hypot(t.clientX - start[0], t.clientY - start[1]) > 10) {
        reset();
      }
    }
    function onEnd() {
      endPull();
      reset();
    }
    function onContextMenu(e: Event) {
      if (state.current.dragging) e.preventDefault();
    }
    root.addEventListener("touchstart", onStart, { passive: true });
    root.addEventListener("touchmove", onMove, { passive: false });
    root.addEventListener("touchend", onEnd);
    root.addEventListener("touchcancel", onEnd);
    root.addEventListener("contextmenu", onContextMenu);
    return () => {
      reset();
      root.removeEventListener("touchstart", onStart);
      root.removeEventListener("touchmove", onMove);
      root.removeEventListener("touchend", onEnd);
      root.removeEventListener("touchcancel", onEnd);
      root.removeEventListener("contextmenu", onContextMenu);
    };
    // beginPull/movePull/endPull only touch refs; canPull is the one live input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canPull]);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <Image
        src="/hero/bust/idle.webp"
        alt="3D avatar of Ken Daniel"
        fill
        priority
        sizes="(min-width: 1024px) 44vw, 92vw"
        draggable={false}
        className={styles.still}
        style={{ opacity: sceneReady ? 0 : 1 }}
      />
      {/* Texture source for the wave; never shown directly. */}
      <video ref={videoRef} muted playsInline preload="auto" aria-hidden className={styles.source} />
      {webgl && <BustScene state={state} video={videoRef} onReady={() => setSceneReady(true)} />}
      <span className={styles.tip} data-on={tip} aria-hidden>
        pull my face
      </span>
      <span className={styles.ouch} data-on={ouch} aria-hidden>
        ouch!
      </span>
    </div>
  );
}
