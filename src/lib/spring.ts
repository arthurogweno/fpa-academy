/**
 * Spring physics in Apple's two-parameter model (apple-motion skill §4):
 *   dampingRatio: 1 = critically damped (no overshoot); < 1 overshoots.
 *   response: seconds to (roughly) reach the target. Not a duration.
 * Mass is 1. stiffness = (2π / response)², damping = 4π·ζ / response.
 * Springs always start from the current (presentation) value and carry velocity,
 * so any animation can be interrupted and re-targeted without a jump (§3).
 */

export type SpringConfig = { dampingRatio: number; response: number };

export const SPRING_DEFAULT: SpringConfig = { dampingRatio: 1, response: 0.35 };
export const SPRING_MOMENTUM: SpringConfig = { dampingRatio: 0.8, response: 0.3 };
export const SPRING_SHEET: SpringConfig = { dampingRatio: 0.8, response: 0.3 };

export function stepSpring(
  x: number, v: number, target: number, cfg: SpringConfig, dt: number,
): [number, number] {
  const k = (2 * Math.PI / cfg.response) ** 2;
  const c = (4 * Math.PI * cfg.dampingRatio) / cfg.response;
  // Semi-implicit Euler with fixed 1/240 s sub-steps for stability.
  const sub = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / sub;
  for (let i = 0; i < sub; i++) {
    const a = -k * (x - target) - c * v;
    v += a * h;
    x += v * h;
  }
  return [x, v];
}

export function isSettled(x: number, v: number, target: number, eps = 0.01): boolean {
  return Math.abs(x - target) < eps && Math.abs(v) < eps * 10;
}

/** Apple's momentum projection (Designing Fluid Interfaces): where a flick is going. */
export function project(velocityPxPerS: number, decelerationRate = 0.998): number {
  return ((velocityPxPerS / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Progressive resistance past a boundary (§9). */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/** Velocity from a short pointer history (px/s). */
export function velocityFromHistory(samples: { t: number; y: number }[]): number {
  if (samples.length < 2) return 0;
  const last = samples[samples.length - 1];
  let first = samples[0];
  for (const s of samples) if (last.t - s.t <= 100) { first = s; break; }
  const dt = (last.t - first.t) / 1000;
  return dt > 0 ? (last.y - first.y) / dt : 0;
}

export type SpringHandle = {
  retarget: (to: number, velocity?: number) => void;
  stop: () => void;
  get value(): number;
  get velocity(): number;
};

type RAF = (cb: (t: number) => void) => number;

/**
 * Drives a value toward a target on the display clock. Calling retarget mid-flight
 * keeps the current value and velocity (interruptible, no "brick wall").
 */
export function animateSpring(
  from: number,
  to: number,
  cfg: SpringConfig,
  onUpdate: (x: number) => void,
  opts: { velocity?: number; onSettle?: () => void; reduced?: boolean; raf?: RAF; caf?: (id: number) => void } = {},
): SpringHandle {
  const raf: RAF = opts.raf ?? ((cb) => requestAnimationFrame(cb));
  const caf = opts.caf ?? ((id) => cancelAnimationFrame(id));
  let x = from, v = opts.velocity ?? 0, target = to, last = 0, id = 0, running = true;
  if (opts.reduced) {
    x = target; v = 0; onUpdate(x); opts.onSettle?.(); running = false;
  }
  const tick = (t: number) => {
    if (!running) return;
    const dt = last ? Math.min((t - last) / 1000, 1 / 30) : 1 / 60;
    last = t;
    [x, v] = stepSpring(x, v, target, cfg, dt);
    if (isSettled(x, v, target)) { x = target; v = 0; onUpdate(x); running = false; opts.onSettle?.(); return; }
    onUpdate(x);
    id = raf(tick);
  };
  if (running) id = raf(tick);
  return {
    retarget(nextTo, velocity) {
      target = nextTo;
      if (velocity !== undefined) v = velocity;
      if (!running) { running = true; last = 0; id = raf(tick); }
    },
    stop() { running = false; caf(id); },
    get value() { return x; },
    get velocity() { return v; },
  };
}

export function prefersReducedMotion(): boolean {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
