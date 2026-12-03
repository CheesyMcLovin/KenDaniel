/** Mutable state shared by the DOM handlers and the WebGL frame loop (kept in a ref, never in React state). */
export interface BustState {
  /** 0 = still image, 1 = wave video; eased in the frame loop. */
  mix: number;
  waving: boolean;
  /** Grab point in UV (0..1, y up) and pull offset in CSS px (y up). */
  grab: [number, number];
  pull: [number, number];
  velocity: [number, number];
  dragging: boolean;
  /** 0..1 reaction to a pinch: squint, blush and redness. Rises while pinching, fades after. */
  pinch: number;
  /** performance.now() of the current blink, or -Infinity. */
  blinkStart: number;
  /** False under reduced motion: released pulls snap back without wobble, and no blinking. */
  lively: boolean;
  onScreen: boolean;
  invalidate: () => void;
}

export function createBustState(): BustState {
  return {
    mix: 0,
    waving: false,
    grab: [0.5, 0.6],
    pull: [0, 0],
    velocity: [0, 0],
    dragging: false,
    pinch: 0,
    blinkStart: -Infinity,
    lively: true,
    onScreen: true,
    invalidate: () => {},
  };
}
