import type React from 'react';

/* ============================================================================
 * PURE DETERMINISTIC SCALAR & EASING PRIMITIVES
 * Zero CSS transitions, zero stateful simulation, zero unseeded randomness.
 * Every function is a pure projection state = f(frame, params).
 * ============================================================================ */

export const clamp = (v: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, v));

export const clamp01 = (v: number): number => clamp(v, 0, 1);

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const prog = (frame: number, startF: number, durF: number): number =>
  clamp01((frame - startF) / Math.max(0.0001, durF));

export const easeInCubic = (t: number): number => {
  const x = clamp01(t);
  return x * x * x;
};

export const easeOutCubic = (t: number): number => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
};

export const easeOutQuart = (t: number): number => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 4);
};

export const easeOutQuint = (t: number): number => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 5);
};

export const easeInOutCubic = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeInOutQuart = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 8 * Math.pow(x, 4) : 1 - Math.pow(-2 * x + 2, 4) / 2;
};

export const easeOutBack = (t: number, overshoot = 1.35): number => {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
};

/**
 * Deterministic hash in [0, 1) from a stable identifier or integer seed.
 */
export const seededHash = (seed: string | number): number => {
  const str = String(seed);
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
};

/**
 * Closed-form critically/underdamped spring response in [0, ~1.06] without
 * frame-to-frame stateful integration.
 */
export const dampedSpring = (
  frame: number,
  startF: number,
  options?: { damping?: number; omega?: number }
): number => {
  const dt = frame - startF;
  if (dt <= 0) return 0;
  const damping = options?.damping ?? 0.24;
  const omega = options?.omega ?? 0.42;
  const env = Math.exp(-damping * dt);
  if (env < 0.0005) return 1;
  return 1 - env * (Math.cos(omega * dt) + (damping / omega) * Math.sin(omega * dt));
};

/* ============================================================================
 * DISNEY MOTION HELPERS — Anticipation, Asymmetric Spacing, Follow-Through
 * ============================================================================ */

export interface AnticipatePopOptions {
  /** If true, element is already visible before startF and pulses in-place. */
  alreadyVisible?: boolean;
  /** Anticipation micro-dip scale target (default 0.94). */
  dipScale?: number;
  /** Peak overshoot scale target (default 1.035). */
  overshootScale?: number;
  /** Subtle vertical anticipation crouch in px (default 4). */
  crouchY?: number;
}

export interface AnticipatePopState {
  scale: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  y: number;
  phase: 'rest' | 'anticipation' | 'launch' | 'settle' | 'done';
  transform: string;
  style: React.CSSProperties;
}

/**
 * Disney Anticipation Pop:
 * 2-frame anticipation micro-dip (0.94) -> brisk launch -> slight overshoot (1.035) -> crisp settle (1.0).
 * Preserves fractional frames and C1 velocity continuity across the overshoot apex.
 */
export const anticipatePop = (
  frame: number,
  startF: number,
  durF = 16,
  options?: AnticipatePopOptions
): AnticipatePopState => {
  const alreadyVisible = options?.alreadyVisible ?? false;
  const dipScale = options?.dipScale ?? 0.94;
  const overshootScale = options?.overshootScale ?? 1.035;
  const crouchY = options?.crouchY ?? 4;

  const safeDur = Math.max(6, durF);
  const antF = Math.min(2, safeDur * 0.16);
  const rem = Math.max(1, safeDur - antF);
  const launchF = rem * 0.44;
  const settleF = Math.max(1, rem - launchF);
  const localF = frame - startF;

  if (localF <= 0) {
    const baseScale = alreadyVisible ? 1 : dipScale;
    const opacity = alreadyVisible ? 1 : 0;
    const transform = `translate3d(0px, ${(alreadyVisible ? 0 : crouchY).toFixed(2)}px, 0px) scale(${baseScale.toFixed(4)}, ${baseScale.toFixed(4)})`;
    return {
      scale: baseScale,
      scaleX: baseScale,
      scaleY: baseScale,
      opacity,
      y: alreadyVisible ? 0 : crouchY,
      phase: 'rest',
      transform,
      style: { opacity, transform },
    };
  }

  if (localF >= safeDur) {
    const transform = 'translate3d(0px, 0px, 0px) scale(1, 1)';
    return {
      scale: 1,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      y: 0,
      phase: 'done',
      transform,
      style: { opacity: 1, transform },
    };
  }

  // Phase 1: 2-frame anticipation micro-dip (coil energy downward into 0.94)
  if (localF <= antF) {
    const u = clamp01(localF / antF);
    const coil = Math.sin(u * Math.PI * 0.5); // 0 -> 1 with zero slope at crouch bottom
    const startScale = alreadyVisible ? 1.0 : 0.975;
    const scale = lerp(startScale, dipScale, coil);
    // Subtle volume-preserving squash clamped to <= 2.2% for crisp typography
    const squash = coil * 0.02;
    const scaleX = scale * (1 + squash);
    const scaleY = scale * (1 - squash);
    const y = crouchY * coil;
    const opacity = alreadyVisible ? 1 : lerp(0, 0.9, easeOutCubic(u));
    const transform = `translate3d(0px, ${y.toFixed(2)}px, 0px) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
    return {
      scale,
      scaleX,
      scaleY,
      opacity,
      y,
      phase: 'anticipation',
      transform,
      style: { opacity, transform },
    };
  }

  // Phase 2: Brisk launch -> slight overshoot (0.94 -> 1.035)
  if (localF <= antF + launchF) {
    const u = clamp01((localF - antF) / launchF);
    const e = easeOutCubic(u); // fast spring departure, zero velocity at 1.035 apex
    const scale = lerp(dipScale, overshootScale, e);
    const stretch = Math.sin(u * Math.PI) * 0.018;
    const scaleX = scale * (1 - stretch * 0.5);
    const scaleY = scale * (1 + stretch);
    const y = lerp(crouchY, -crouchY * 0.35, e);
    const opacity = alreadyVisible ? 1 : lerp(0.9, 1, easeOutCubic(Math.min(1, u * 3.0)));
    const transform = `translate3d(0px, ${y.toFixed(2)}px, 0px) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
    return {
      scale,
      scaleX,
      scaleY,
      opacity,
      y,
      phase: 'launch',
      transform,
      style: { opacity, transform },
    };
  }

  // Phase 3: Crisp C1-continuous settle (1.035 -> 1.0)
  const u = clamp01((localF - antF - launchF) / settleF);
  const e = easeInOutCubic(u); // zero velocity at both 1.035 apex and 1.0 rest
  const scale = lerp(overshootScale, 1.0, e);
  const y = lerp(-crouchY * 0.35, 0, e);
  const transform = `translate3d(0px, ${y.toFixed(2)}px, 0px) scale(${scale.toFixed(4)}, ${scale.toFixed(4)})`;
  return {
    scale,
    scaleX: scale,
    scaleY: scale,
    opacity: 1,
    y,
    phase: 'settle',
    transform,
    style: { opacity: 1, transform },
  };
};

export interface AsymmetricSlideState {
  x: number;
  y: number;
  opacity: number;
  progress: number;
  /** Normalized instantaneous travel speed in [0, 1] for secondary motion / accents. */
  velocity: number;
  transform: string;
  style: React.CSSProperties;
}

/**
 * Disney Asymmetric Slide:
 * Fast departure (~73% travel in the first quarter), long cushioned settle into rest.
 * `dx, dy` represent the initial displacement offset that eases to (0, 0).
 */
export const asymmetricSlide = (
  frame: number,
  startF: number,
  durF = 20,
  dx = 0,
  dy = 28
): AsymmetricSlideState => {
  const rawT = prog(frame, startF, durF);
  if (rawT <= 0) {
    const transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0px)`;
    return {
      x: dx,
      y: dy,
      opacity: 0,
      progress: 0,
      velocity: 0,
      transform,
      style: { opacity: 0, transform },
    };
  }
  if (rawT >= 1) {
    const transform = 'translate3d(0px, 0px, 0px)';
    return {
      x: 0,
      y: 0,
      opacity: 1,
      progress: 1,
      velocity: 0,
      transform,
      style: { opacity: 1, transform },
    };
  }

  // Power 4.5 asymmetric deceleration: explosive departure, long silky brake
  const power = 4.5;
  const p = 1 - Math.pow(1 - rawT, power);
  const velocity = Math.pow(1 - rawT, power - 1); // normalized derivative (max 1 at rawT=0)
  const x = (1 - p) * dx;
  const y = (1 - p) * dy;
  // Opacity leads position slightly so subject is crisp throughout the long settle tail
  const opacity = easeOutCubic(Math.min(1, rawT * 2.6));
  const transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px)`;

  return {
    x,
    y,
    opacity,
    progress: p,
    velocity,
    transform,
    style: { opacity, transform },
  };
};

/* ============================================================================
 * 3D MACRO CAMERA EVALUATOR WITH FREEZE / HOLD-AFTER-FRAME SUPPORT
 * ============================================================================ */

export type CameraEase = 'smooth' | 'cushioned' | 'linear';

export interface CameraKeyframe {
  f: number;
  x?: number;     // translateX in px (inside scaled stage)
  y?: number;     // translateY in px
  scale?: number; // zoom factor
  rx?: number;    // rotateX deg
  ry?: number;    // rotateY deg
  rz?: number;    // rotateZ deg
  blur?: number;  // rack-focus / optical blur px
  ease?: CameraEase;
}

export interface CameraState {
  x: number;
  y: number;
  scale: number;
  rx: number;
  ry: number;
  rz: number;
  blur: number;
}

export interface EvalCameraOptions {
  holdAfterFrame?: number;
}

const DEFAULT_CAM: CameraState = {
  x: 0,
  y: 0,
  scale: 1,
  rx: 0,
  ry: 0,
  rz: 0,
  blur: 0,
};

const applyCameraEase = (t: number, ease: CameraEase = 'smooth'): number => {
  switch (ease) {
    case 'cushioned':
      return easeOutQuart(t);
    case 'linear':
      return clamp01(t);
    case 'smooth':
    default:
      return easeInOutCubic(t);
  }
};

/**
 * Smooth damped 3D macro camera interpolation across keyframes.
 * Supports optional `holdAfterFrame` (as number or `{ holdAfterFrame }`) so
 * all camera motion freezes cleanly at `min(frame, holdAfterFrame)` for
 * pixel-identical final-frame hold QC.
 */
export const evalCamera = (
  frame: number,
  keyframes: CameraKeyframe[],
  holdAfterFrame?: number | EvalCameraOptions
): CameraState => {
  if (!keyframes.length) return { ...DEFAULT_CAM };

  const freezeAt =
    typeof holdAfterFrame === 'number'
      ? holdAfterFrame
      : holdAfterFrame?.holdAfterFrame;
  const effFrame = freezeAt !== undefined ? Math.min(frame, freezeAt) : frame;

  const full = keyframes
    .map((k) => ({
      f: k.f,
      x: k.x ?? 0,
      y: k.y ?? 0,
      scale: k.scale ?? 1,
      rx: k.rx ?? 0,
      ry: k.ry ?? 0,
      rz: k.rz ?? 0,
      blur: k.blur ?? 0,
      ease: k.ease ?? ('smooth' as CameraEase),
    }))
    .sort((a, b) => a.f - b.f);

  if (effFrame <= full[0].f) {
    const first = full[0];
    return {
      x: first.x,
      y: first.y,
      scale: first.scale,
      rx: first.rx,
      ry: first.ry,
      rz: first.rz,
      blur: first.blur,
    };
  }

  const last = full[full.length - 1];
  if (effFrame >= last.f) {
    return {
      x: last.x,
      y: last.y,
      scale: last.scale,
      rx: last.rx,
      ry: last.ry,
      rz: last.rz,
      blur: last.blur,
    };
  }

  for (let i = 0; i < full.length - 1; i++) {
    const a = full[i];
    const b = full[i + 1];
    if (effFrame >= a.f && effFrame <= b.f) {
      const span = b.f - a.f;
      if (span <= 0.0001) {
        return {
          x: b.x,
          y: b.y,
          scale: b.scale,
          rx: b.rx,
          ry: b.ry,
          rz: b.rz,
          blur: b.blur,
        };
      }
      const rawT = (effFrame - a.f) / span;
      const t = applyCameraEase(rawT, b.ease);
      return {
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t),
        scale: lerp(a.scale, b.scale, t),
        rx: lerp(a.rx, b.rx, t),
        ry: lerp(a.ry, b.ry, t),
        rz: lerp(a.rz, b.rz, t),
        blur: lerp(a.blur, b.blur, t),
      };
    }
  }

  return {
    x: last.x,
    y: last.y,
    scale: last.scale,
    rx: last.rx,
    ry: last.ry,
    rz: last.rz,
    blur: last.blur,
  };
};

export interface CameraBreathing {
  rx: number;
  ry: number;
  y: number;
}

/**
 * Subtle organic motorized-rig breathing that freezes cleanly at `min(frame, holdAfterFrame)`.
 */
export const evalCameraBreathing = (
  frame: number,
  holdAfterFrame?: number,
  intensity = 1
): CameraBreathing => {
  if (intensity <= 0) return { rx: 0, ry: 0, y: 0 };
  const effFrame = holdAfterFrame !== undefined ? Math.min(frame, holdAfterFrame) : frame;
  return {
    rx: Math.sin(effFrame * 0.031) * 0.32 * intensity,
    ry: Math.cos(effFrame * 0.024) * 0.42 * intensity,
    y: Math.sin(effFrame * 0.027) * 2.0 * intensity,
  };
};

/* ============================================================================
 * TACTILE POINTER EVALUATOR — Curved Arcs + Click Anticipation & Spring Release
 * ============================================================================ */

export interface PointerKeyframe {
  f: number;
  x: number;
  y: number;
  click?: boolean;
  opacity?: number;
  /** Optional curve arc ratio (-0.4..0.4); set 0 for strictly straight travel. */
  arc?: number;
}

export interface PointerState {
  x: number;
  y: number;
  opacity: number;
  /** Scale with realistic click anticipation (1.06) -> compression (0.84) -> spring release (1.03 -> 1.0). */
  scale: number;
  /** Subtle vertical lift before press and tactile dip during press (px). */
  liftY: number;
  /** Subtle velocity-driven wrist tilt (deg, clamped to [-4, 4]). */
  tiltDeg: number;
  clicking: boolean;
  /** 0..1 eased progress of the click ring ripple (0 when inactive). */
  clickPulse: number;
  clickRippleOpacity: number;
}

const evalQuadraticPoint = (
  ax: number,
  ay: number,
  cx: number,
  cy: number,
  bx: number,
  by: number,
  t: number
): { x: number; y: number; vx: number; vy: number } => {
  const mt = 1 - t;
  const x = mt * mt * ax + 2 * mt * t * cx + t * t * bx;
  const y = mt * mt * ay + 2 * mt * t * cy + t * t * by;
  const vx = 2 * mt * (cx - ax) + 2 * t * (bx - cx);
  const vy = 2 * mt * (cy - ay) + 2 * t * (by - cy);
  return { x, y, vx, vy };
};

/**
 * Evaluates a curved, organically eased pointer trajectory with Disney click
 * anticipation (slight lift before press), tactile compression (0.84),
 * spring release, and concentric ring ripple.
 */
export const evalPointer = (
  frame: number,
  keyframes: PointerKeyframe[],
  holdAfterFrame?: number
): PointerState => {
  const idle: PointerState = {
    x: 0,
    y: 0,
    opacity: 0,
    scale: 1,
    liftY: 0,
    tiltDeg: 0,
    clicking: false,
    clickPulse: 0,
    clickRippleOpacity: 0,
  };
  if (!keyframes.length) return idle;

  const effFrame = holdAfterFrame !== undefined ? Math.min(frame, holdAfterFrame) : frame;
  const kfs = [...keyframes].sort((a, b) => a.f - b.f);

  if (effFrame < kfs[0].f) {
    return {
      ...idle,
      x: kfs[0].x,
      y: kfs[0].y,
      opacity: 0,
    };
  }

  const last = kfs[kfs.length - 1];
  let x = last.x;
  let y = last.y;
  let opacity = last.opacity ?? 1;
  let tiltDeg = 0;

  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (effFrame >= a.f && effFrame <= b.f) {
      const span = b.f - a.f;
      if (span <= 0.0001) {
        x = b.x;
        y = b.y;
        opacity = b.opacity ?? 1;
        break;
      }
      const rawT = clamp01((effFrame - a.f) / span);
      // Slight asymmetric human trackpad curve: brisk launch, careful precision brake onto target
      const t = rawT < 0.45
        ? easeInOutCubic(rawT)
        : lerp(easeInOutCubic(rawT), easeOutQuart(rawT), 0.35);

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 4 && b.arc !== 0) {
        const arcRatio = b.arc ?? 0.14;
        const arcMag = arcRatio * Math.min(dist, 420);
        // Natural wrist arc bowing gently upward/outward perpendicular to chord
        const nx = -dy / dist;
        const ny = dx / dist;
        const sign = dx >= 0 ? -1 : 1;
        const cx = (a.x + b.x) * 0.5 + nx * arcMag * sign;
        const cy = (a.y + b.y) * 0.5 + ny * arcMag * sign;
        const pt = evalQuadraticPoint(a.x, a.y, cx, cy, b.x, b.y, t);
        x = pt.x;
        y = pt.y;
        const speedNorm = clamp01(Math.hypot(pt.vx, pt.vy) / 500);
        tiltDeg = clamp((pt.vx / 220) * 3.5 * speedNorm, -4, 4);
      } else {
        x = lerp(a.x, b.x, t);
        y = lerp(a.y, b.y, t);
      }

      opacity = lerp(a.opacity ?? 1, b.opacity ?? 1, easeOutCubic(rawT));
      break;
    }
  }

  // Click choreography:
  // [-3, 0): 3-frame micro-lift anticipation (1.0 -> 1.06, liftY -2.5px)
  // [0, 3]: brisk tactile press compression (1.06 -> 0.84, liftY +2.0px)
  // (3, 5]: 2-frame weighted contact hold (0.84)
  // (5, 13]: spring release rebound (0.84 -> 1.03 -> 1.0)
  // [1, 19]: ring ripple expansion
  let scale = 1;
  let liftY = 0;
  let clicking = false;
  let clickPulse = 0;
  let clickRippleOpacity = 0;

  for (const k of kfs) {
    if (!k.click) continue;
    const df = effFrame - k.f;
    if (df >= -3 && df <= 19) {
      if (df < 0) {
        // Anticipation lift right before click contact
        const u = clamp01((df + 3) / 3);
        const lift = Math.sin(u * Math.PI * 0.5);
        scale = lerp(1.0, 1.06, lift);
        liftY = -2.5 * lift;
      } else if (df <= 3) {
        // Fast downward press into compression 0.84
        const u = clamp01(df / 3);
        const e = easeOutCubic(u);
        scale = lerp(1.06, 0.84, e);
        liftY = lerp(-2.5, 2.0, e);
        clicking = true;
      } else if (df <= 5) {
        // Brief contact hold for physical weight
        scale = 0.84;
        liftY = 2.0;
        clicking = true;
      } else if (df <= 13) {
        // Crisp spring release: 0.84 -> 1.03 (frames 5..9) -> 1.0 (frames 9..13)
        if (df <= 9) {
          const u = clamp01((df - 5) / 4);
          const e = easeOutCubic(u);
          scale = lerp(0.84, 1.03, e);
          liftY = lerp(2.0, -0.8, e);
        } else {
          const u = clamp01((df - 9) / 4);
          const e = easeInOutCubic(u);
          scale = lerp(1.03, 1.0, e);
          liftY = lerp(-0.8, 0, e);
        }
      }

      if (df >= 1 && df <= 19) {
        const rawRipple = clamp01((df - 1) / 18);
        clickPulse = easeOutCubic(rawRipple);
        clickRippleOpacity = (1 - rawRipple) * (1 - rawRipple) * 0.82;
      }
    }
  }

  return {
    x,
    y,
    opacity,
    scale,
    liftY,
    tiltDeg,
    clicking,
    clickPulse,
    clickRippleOpacity,
  };
};

/* ============================================================================
 * MECHANICAL COUNTER ROLL & TYPEWRITER REVEAL
 * ============================================================================ */

export interface RollValueResult {
  text: string;
  value: number;
  /** Vertical spin-blur px derived analytically from instantaneous easing derivative. */
  speedBlur: number;
  /** Normalized derivative velocity in [0, 1]. */
  velocity: number;
}

/**
 * Mechanical counter roll with analytic derivative velocity for vertical spin-blur
 * during fast numerical transitions (e.g. 480 -> 550).
 */
export const rollValue = (
  frame: number,
  startF: number,
  durF: number,
  from: number,
  to: number,
  decimals = 1
): RollValueResult => {
  const rawT = prog(frame, startF, durF);

  if (rawT <= 0) {
    return {
      text: decimals > 0 ? from.toFixed(decimals) : Math.round(from).toString(),
      value: from,
      speedBlur: 0,
      velocity: 0,
    };
  }

  if (rawT >= 1) {
    return {
      text: decimals > 0 ? to.toFixed(decimals) : Math.round(to).toString(),
      value: to,
      speedBlur: 0,
      velocity: 0,
    };
  }

  // Asymmetric easeOutCubic: fast mechanical launch, crisp single-digit landing clicks
  const t = easeOutCubic(rawT);
  const value = lerp(from, to, t);

  // Analytic derivative of easeOutCubic(u) = 3 * (1 - u)^2, smoothly ramped in over first 12%
  // so frame 1 doesn't flash abruptly, and strictly zero at rest.
  const rampIn = easeOutCubic(Math.min(1, rawT / 0.12));
  const rawDeriv = 3 * Math.pow(1 - rawT, 2) * rampIn; // peak ~ 2.4
  const velocity = clamp01(rawDeriv / 2.4);

  // Scale blur subtly by delta/duration rate so big rolls (480->550) spin-blur convincingly
  // while tiny decimal ticks remain razor sharp.
  const rateScale = clamp(Math.abs(to - from) / Math.max(10, durF * 0.9), 0.35, 1.35);
  const speedBlur = rawT < 0.96 ? clamp(velocity * 2.6 * rateScale, 0, 3.4) : 0;

  return {
    text: decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString(),
    value,
    speedBlur,
    velocity,
  };
};

/**
 * Pure deterministic Unicode-safe character typing reveal.
 */
export const typeChars = (
  text: string,
  frame: number,
  startF: number,
  framesPerChar = 3.2
): string => {
  if (frame < startF) return '';
  const chars = Array.from(text);
  const count = Math.min(
    chars.length,
    Math.floor((frame - startF) / Math.max(0.1, framesPerChar)) + 1
  );
  return chars.slice(0, count).join('');
};

/* ============================================================================
 * SEMANTIC CAMERA TRANSITIONS (Continuous Spatial Handoffs, Not Fade Resets)
 * ============================================================================ */

export type TransitionStyle =
  | 'zoom-dive'
  | 'whip-right'
  | 'whip-left'
  | 'pull-out'
  | 'cut';

export interface WhipTransitionState {
  x: number;
  y: number;
  scale: number;
  rz: number;
  blur: number;
  opacity: number;
}

const NEUTRAL_TRANSITION: WhipTransitionState = {
  x: 0,
  y: 0,
  scale: 1,
  rz: 0,
  blur: 0,
  opacity: 1,
};

const evalEnterPhase = (
  t: number,
  style: TransitionStyle
): WhipTransitionState => {
  if (style === 'cut' || t >= 1) return NEUTRAL_TRANSITION;
  const pQuart = easeOutQuart(t);
  const pQuint = easeOutQuint(t);
  const fastOp = easeOutCubic(Math.min(1, t * 2.5));

  switch (style) {
    case 'zoom-dive':
      return {
        x: 0,
        y: 0,
        scale: lerp(0.9, 1.0, pQuart),
        rz: 0,
        blur: (1 - pQuart) * 5.5,
        opacity: fastOp,
      };
    case 'pull-out':
      return {
        x: 0,
        y: 0,
        scale: lerp(1.16, 1.0, pQuart),
        rz: 0,
        blur: (1 - pQuart) * 5.0,
        opacity: fastOp,
      };
    case 'whip-right':
      return {
        x: lerp(260, 0, pQuint),
        y: 0,
        scale: lerp(1.03, 1.0, pQuint),
        rz: lerp(1.5, 0, pQuint),
        blur: (1 - pQuint) * 8.0,
        opacity: easeOutCubic(Math.min(1, t * 3.0)),
      };
    case 'whip-left':
      return {
        x: lerp(-260, 0, pQuint),
        y: 0,
        scale: lerp(1.03, 1.0, pQuint),
        rz: lerp(-1.5, 0, pQuint),
        blur: (1 - pQuint) * 8.0,
        opacity: easeOutCubic(Math.min(1, t * 3.0)),
      };
    default:
      return NEUTRAL_TRANSITION;
  }
};

const evalExitPhase = (
  t: number,
  style: TransitionStyle
): WhipTransitionState => {
  if (style === 'cut' || t <= 0) return NEUTRAL_TRANSITION;
  const e = easeInCubic(t);
  const exitOp = clamp01(1 - Math.pow(e, 1.65));

  switch (style) {
    case 'zoom-dive':
      return {
        x: 0,
        y: 0,
        scale: lerp(1.0, 1.22, e),
        rz: 0,
        blur: e * 7.5,
        opacity: exitOp,
      };
    case 'pull-out':
      return {
        x: 0,
        y: 0,
        scale: lerp(1.0, 0.86, e),
        rz: 0,
        blur: e * 6.0,
        opacity: exitOp,
      };
    case 'whip-right':
      return {
        x: lerp(0, -260, e),
        y: 0,
        scale: lerp(1.0, 1.03, e),
        rz: lerp(0, -1.5, e),
        blur: e * 8.5,
        opacity: clamp01(1 - Math.pow(e, 1.8)),
      };
    case 'whip-left':
      return {
        x: lerp(0, 260, e),
        y: 0,
        scale: lerp(1.0, 1.03, e),
        rz: lerp(0, 1.5, e),
        blur: e * 8.5,
        opacity: clamp01(1 - Math.pow(e, 1.8)),
      };
    default:
      return NEUTRAL_TRANSITION;
  }
};

/**
 * Semantic scene transition evaluator (`zoom-dive`, `whip-right`, `whip-left`, `pull-out`, `cut`).
 * Replaces generic cross-fade resets with directional optical handoffs.
 */
export const whipTransition = (
  frame: number,
  durationFrames: number,
  enterStyle: TransitionStyle = 'cut',
  exitStyle: TransitionStyle = 'cut',
  options?: { enterDur?: number; exitDur?: number }
): WhipTransitionState => {
  const enterDur = options?.enterDur ?? 11;
  const exitDur = options?.exitDur ?? 11;

  const enterT = prog(frame, 0, enterDur);
  const exitT = prog(frame, Math.max(0, durationFrames - exitDur), exitDur);

  const en = evalEnterPhase(enterT, enterStyle);
  const ex = evalExitPhase(exitT, exitStyle);

  return {
    x: en.x + ex.x,
    y: en.y + ex.y,
    scale: en.scale * ex.scale,
    rz: en.rz + ex.rz,
    blur: en.blur + ex.blur,
    opacity: clamp01(en.opacity * ex.opacity),
  };
};
