import React from 'react';
import { Img } from 'remotion';
import {
  CANVAS,
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  LAB,
  PAPER,
  SurfaceName,
} from './tokens';
import {
  CameraKeyframe,
  PointerKeyframe,
  TransitionStyle,
  anticipatePop,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  evalCamera,
  evalCameraBreathing,
  evalPointer,
  lerp,
  prog,
  whipTransition,
} from './motion';

/* ============================================================================
 * 1. MACRO 3D CAMERA STAGE — 1080x1440 DSLR Perspective + Optical Textures
 * ============================================================================ */

export interface MacroCameraStageProps {
  surface: SurfaceName;
  frame: number;
  durationFrames: number;
  keyframes: CameraKeyframe[];
  enterStyle?: TransitionStyle;
  exitStyle?: TransitionStyle;
  /** 0..1 shallow depth-of-field edge optical softness (default 0.85). */
  dofIntensity?: number;
  /** 0..1 subtle organic rig breathing amplitude (default 1). */
  breathIntensity?: number;
  /** When set, ALL camera & breathing motion freezes cleanly at min(frame, freezeFrame). */
  freezeFrame?: number;
  /** Optional subtle paper/surface texture image URL overlaid with low multiply opacity. */
  paperTextureSrc?: string;
  /** Opacity for optional paperTextureSrc overlay (default 0.14 on paper, 0.06 on lab). */
  paperTextureOpacity?: number;
  children: React.ReactNode;
}

export const MacroCameraStage: React.FC<MacroCameraStageProps> = ({
  surface,
  frame,
  durationFrames,
  keyframes,
  enterStyle = 'cut',
  exitStyle = 'cut',
  dofIntensity = 0.85,
  breathIntensity = 1,
  freezeFrame,
  paperTextureSrc,
  paperTextureOpacity,
  children,
}) => {
  const cam = evalCamera(frame, keyframes, freezeFrame);
  const breath = evalCameraBreathing(frame, freezeFrame, breathIntensity);
  const trans = whipTransition(
    freezeFrame !== undefined && exitStyle === 'cut' ? Math.min(frame, freezeFrame) : frame,
    durationFrames,
    enterStyle,
    exitStyle
  );

  const totalScale = cam.scale * trans.scale;
  const totalRx = cam.rx + breath.rx;
  const totalRy = cam.ry + breath.ry;
  const totalRz = cam.rz + trans.rz;
  const totalX = cam.x + trans.x;
  const totalY = cam.y + breath.y + trans.y;
  const totalBlur = cam.blur + trans.blur;

  const isPaper = surface === 'paper';
  const bg = isPaper ? PAPER.bg : LAB.bg;
  const texOpacity = paperTextureOpacity ?? (isPaper ? 0.14 : 0.06);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: CANVAS.width,
        height: CANVAS.height,
        backgroundColor: bg,
        overflow: 'hidden',
        opacity: trans.opacity,
      }}
    >
      {/* Studio desk lighting radial falloff */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isPaper
            ? 'radial-gradient(ellipse 84% 68% at 50% 44%, #F8F6F0 0%, #F4F1EA 56%, #E5DFD2 100%)'
            : 'radial-gradient(ellipse 84% 68% at 50% 46%, #14161D 0%, #0B0C0F 60%, #060709 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Optical paper fiber dot grain / obsidian precision engineering grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: isPaper ? 0.036 : 0.052,
          backgroundImage: isPaper
            ? 'radial-gradient(#171717 0.75px, transparent 0.75px)'
            : 'linear-gradient(rgba(243,239,231,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(243,239,231,0.22) 1px, transparent 1px)',
          backgroundSize: isPaper ? '18px 18px' : '68px 68px',
          pointerEvents: 'none',
        }}
      />

      {/* Optional real paper texture plate with low multiply blend */}
      {paperTextureSrc && (
        <Img
          src={paperTextureSrc}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: texOpacity,
            mixBlendMode: isPaper ? 'multiply' : 'screen',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* 3D Macro Perspective Camera Stage (1400px optical rig) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          perspective: '1400px',
          perspectiveOrigin: '50% 48%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: CANVAS.width,
            height: CANVAS.height,
            transformStyle: 'preserve-3d',
            transformOrigin: '50% 48%',
            transform: `scale(${totalScale.toFixed(4)}) rotateX(${totalRx.toFixed(
              2
            )}deg) rotateY(${totalRy.toFixed(2)}deg) rotateZ(${totalRz.toFixed(
              2
            )}deg) translate3d(${totalX.toFixed(1)}px, ${totalY.toFixed(1)}px, 0px)`,
            filter: totalBlur > 0.12 ? `blur(${totalBlur.toFixed(2)}px)` : undefined,
          }}
        >
          {children}
        </div>
      </div>

      {/* Shallow Depth-of-Field DSLR Top/Bottom Optical Vignette */}
      {dofIntensity > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background: isPaper
                ? `linear-gradient(180deg, rgba(220,213,198,${(0.56 * dofIntensity).toFixed(3)}) 0%, rgba(244,241,234,0) 14%, rgba(244,241,234,0) 84%, rgba(210,202,188,${(0.66 * dofIntensity).toFixed(3)}) 100%)`
                : `linear-gradient(180deg, rgba(4,5,7,${(0.76 * dofIntensity).toFixed(3)}) 0%, rgba(11,12,15,0) 14%, rgba(11,12,15,0) 84%, rgba(4,5,7,${(0.84 * dofIntensity).toFixed(3)}) 100%)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              boxShadow: isPaper
                ? `inset 0 0 124px rgba(35, 28, 18, ${(0.13 * dofIntensity).toFixed(3)})`
                : `inset 0 0 144px rgba(0, 0, 0, ${(0.52 * dofIntensity).toFixed(3)})`,
            }}
          />
        </>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. HAND-DRAWN ORGANIC SVG INK STROKES (stroke-dashoffset)
 * ============================================================================ */

export const HandUnderline: React.FC<{
  width: number;
  frame: number;
  startF: number;
  durF?: number;
  color?: string;
  strokeWidth?: number;
  double?: boolean;
  style?: React.CSSProperties;
}> = ({
  width,
  frame,
  startF,
  durF = 16,
  color = PAPER.accent,
  strokeWidth = 4.5,
  double = false,
  style,
}) => {
  const t1 = easeOutQuart(prog(frame, startF, durF));
  const t2 = double ? easeOutQuart(prog(frame, startF + Math.round(durF * 0.35), durF * 0.85)) : 0;
  const len = width + 42;
  const h = double ? 24 : 18;
  const d1 = `M 3 ${h - (double ? 12 : 5)} Q ${width * 0.32} ${h - (double ? 16 : 9)} ${
    width * 0.64
  } ${h - (double ? 13 : 6)} T ${width - 3} ${h - (double ? 14 : 7)}`;
  const d2 = `M ${Math.min(10, width * 0.05)} ${h - 4} Q ${width * 0.45} ${h - 7} ${
    width * 0.94
  } ${h - 5}`;

  return (
    <svg
      width={width}
      height={h}
      viewBox={`0 0 ${width} ${h}`}
      style={{ overflow: 'visible', display: 'block', pointerEvents: 'none', ...style }}
    >
      <path
        d={d1}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - t1)}
        opacity={t1 > 0.01 ? 0.94 : 0}
      />
      {double && (
        <path
          d={d2}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * 0.72}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - t2)}
          opacity={t2 > 0.01 ? 0.82 : 0}
        />
      )}
    </svg>
  );
};

export const HandOval: React.FC<{
  width: number;
  height: number;
  frame: number;
  startF: number;
  durF?: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}> = ({
  width,
  height,
  frame,
  startF,
  durF = 20,
  color = PAPER.accent,
  strokeWidth = 4.5,
  style,
}) => {
  const t = easeOutCubic(prog(frame, startF, durF));
  const cx = width / 2;
  const cy = height / 2;
  const rx = width * 0.48;
  const ry = height * 0.46;
  const perim =
    Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry))) * 1.18;

  const d = `M ${cx - rx * 0.25} ${cy - ry * 0.98}
    C ${cx + rx * 0.82} ${cy - ry * 1.06}, ${cx + rx * 1.06} ${cy - ry * 0.35}, ${cx + rx * 0.98} ${cy + ry * 0.12}
    C ${cx + rx * 0.92} ${cy + ry * 0.86}, ${cx + rx * 0.22} ${cy + ry * 1.04}, ${cx - rx * 0.24} ${cy + ry * 0.97}
    C ${cx - rx * 0.92} ${cy + ry * 0.88}, ${cx - rx * 1.05} ${cy + ry * 0.16}, ${cx - rx * 0.96} ${cy - ry * 0.36}
    C ${cx - rx * 0.86} ${cy - ry * 0.88}, ${cx - rx * 0.15} ${cy - ry * 1.02}, ${cx + rx * 0.18} ${cy - ry * 0.92}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: 'visible', pointerEvents: 'none', ...style }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={perim}
        strokeDashoffset={perim * (1 - t)}
        opacity={t > 0.01 ? 0.93 : 0}
      />
    </svg>
  );
};

export const HandCheck: React.FC<{
  size?: number;
  frame: number;
  startF: number;
  durF?: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}> = ({
  size = 44,
  frame,
  startF,
  durF = 12,
  color = PAPER.accent,
  strokeWidth = 5.2,
  style,
}) => {
  const t = easeOutQuart(prog(frame, startF, durF));
  const len = 84;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      style={{ overflow: 'visible', flexShrink: 0, pointerEvents: 'none', ...style }}
    >
      <path
        d="M 8 25.5 Q 14.5 31.8 19.2 36.2 Q 28.5 23.8 41 10.5"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - t)}
        opacity={t > 0.01 ? 1 : 0}
      />
    </svg>
  );
};

export const HandCross: React.FC<{
  size?: number;
  frame: number;
  startF: number;
  durF?: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}> = ({
  size = 40,
  frame,
  startF,
  durF = 12,
  color = PAPER.accent,
  strokeWidth = 5,
  style,
}) => {
  // Two-stroke pen gesture with a crisp micro-beat between stroke 1 and stroke 2
  const t1 = easeOutQuart(prog(frame, startF, durF * 0.48));
  const t2 = easeOutQuart(prog(frame, startF + durF * 0.46, durF * 0.54));
  const len = 54;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      style={{ overflow: 'visible', flexShrink: 0, pointerEvents: 'none', ...style }}
    >
      <path
        d="M 9 10 Q 21.5 21.5 35 34.5"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - t1)}
        opacity={t1 > 0.01 ? 1 : 0}
      />
      <path
        d="M 35 9.5 Q 22.5 22.5 9 35"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - t2)}
        opacity={t2 > 0.01 ? 1 : 0}
      />
    </svg>
  );
};

export const HandStrike: React.FC<{
  width: number;
  height?: number;
  frame: number;
  startF: number;
  durF?: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}> = ({
  width,
  height = 44,
  frame,
  startF,
  durF = 14,
  color = PAPER.accent,
  strokeWidth = 5,
  style,
}) => {
  const t = easeOutQuart(prog(frame, startF, durF));
  const len = Math.hypot(width, height * 0.35) + 28;
  const d = `M 0 ${height * 0.62} Q ${width * 0.48} ${height * 0.47} ${width} ${height * 0.37}`;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        pointerEvents: 'none',
        overflow: 'visible',
        ...style,
      }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - t)}
        opacity={t > 0.01 ? 0.94 : 0}
      />
    </svg>
  );
};

export const HandBracket: React.FC<{
  height?: number;
  width?: number;
  side?: 'left' | 'right' | 'top' | 'bottom';
  variant?: 'curly' | 'square';
  frame: number;
  startF: number;
  durF?: number;
  color?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
}> = ({
  height,
  width,
  side = 'left',
  variant = 'curly',
  frame,
  startF,
  durF = 18,
  color = PAPER.accent,
  strokeWidth = 4,
  style,
}) => {
  const isHorizontal = side === 'top' || side === 'bottom';
  const w = width ?? (isHorizontal ? 160 : 28);
  const h = height ?? (isHorizontal ? 28 : 140);
  const t = easeOutQuart(prog(frame, startF, durF));

  let d = '';
  if (!isHorizontal) {
    const pad = 4;
    const midY = h / 2;
    const isLeft = side === 'left';
    const xTip = isLeft ? w - pad : pad;
    const xSpine = isLeft ? w * 0.48 : w * 0.52;
    const xBeak = isLeft ? pad : w - pad;

    if (variant === 'square') {
      d = `M ${xTip} ${pad} Q ${xSpine} ${pad + 1} ${xBeak + (isLeft ? 3 : -3)} ${pad + 4}
           L ${xBeak + (isLeft ? 2 : -2)} ${h - pad - 4}
           Q ${xSpine} ${h - pad - 1} ${xTip} ${h - pad}`;
    } else {
      d = `M ${xTip} ${pad}
           C ${xSpine} ${pad + 1}, ${xSpine} ${midY * 0.34}, ${xSpine} ${midY * 0.62}
           C ${xSpine} ${midY * 0.88}, ${xSpine} ${midY - 6}, ${xBeak} ${midY}
           C ${xSpine} ${midY + 6}, ${xSpine} ${midY + midY * 0.12}, ${xSpine} ${h - midY * 0.62}
           C ${xSpine} ${h - midY * 0.34}, ${xSpine} ${h - pad - 1}, ${xTip} ${h - pad}`;
    }
  } else {
    const pad = 4;
    const midX = w / 2;
    const isTop = side === 'top';
    const yTip = isTop ? h - pad : pad;
    const ySpine = isTop ? h * 0.48 : h * 0.52;
    const yBeak = isTop ? pad : h - pad;

    if (variant === 'square') {
      d = `M ${pad} ${yTip} Q ${pad + 1} ${ySpine} ${pad + 4} ${yBeak + (isTop ? 3 : -3)}
           L ${w - pad - 4} ${yBeak + (isTop ? 2 : -2)}
           Q ${w - pad - 1} ${ySpine} ${w - pad} ${yTip}`;
    } else {
      d = `M ${pad} ${yTip}
           C ${pad + 1} ${ySpine}, ${midX * 0.34} ${ySpine}, ${midX * 0.62} ${ySpine}
           C ${midX * 0.88} ${ySpine}, ${midX - 6} ${ySpine}, ${midX} ${yBeak}
           C ${midX + 6} ${ySpine}, ${midX + midX * 0.12} ${ySpine}, ${w - midX * 0.62} ${ySpine}
           C ${w - midX * 0.34} ${ySpine}, ${w - pad - 1} ${ySpine}, ${w - pad} ${yTip}`;
    }
  }

  const len = (isHorizontal ? w + h * 2.4 : h + w * 2.4) * 1.25;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ overflow: 'visible', flexShrink: 0, pointerEvents: 'none', ...style }}
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - t)}
        opacity={t > 0.01 ? 0.92 : 0}
      />
    </svg>
  );
};

/* ============================================================================
 * 3. TACTILE UI PRIMITIVES — Caret, MouseCursor, Marquee, Callout, Highlight
 * ============================================================================ */

export const BlinkingCaret: React.FC<{
  frame: number;
  height?: number;
  width?: number;
  color?: string;
  visible?: boolean;
  freezeFrame?: number;
  style?: React.CSSProperties;
}> = ({
  frame,
  height = 64,
  width = 4.5,
  color = PAPER.accent,
  visible = true,
  freezeFrame,
  style,
}) => {
  if (!visible) return null;
  const effFrame = freezeFrame !== undefined ? Math.min(frame, freezeFrame) : frame;
  const blink = Math.floor(effFrame / 11) % 2 === 0 ? 1 : 0.14;
  return (
    <span
      style={{
        display: 'inline-block',
        width,
        height,
        backgroundColor: color,
        marginLeft: 6,
        verticalAlign: '-0.12em',
        borderRadius: 2,
        opacity: blink,
        ...style,
      }}
    />
  );
};

export const MouseCursor: React.FC<{
  frame: number;
  keyframes: PointerKeyframe[];
  freezeFrame?: number;
  rippleColor?: string;
}> = ({ frame, keyframes, freezeFrame, rippleColor = PAPER.accent }) => {
  const p = evalPointer(frame, keyframes, freezeFrame);
  if (p.opacity <= 0.01) return null;

  // Contact shadow tightens when pressed down onto UI surface
  const shadowY = p.clicking ? 3 : 7;
  const shadowBlur = p.clicking ? 6 : 13;
  const shadowAlpha = p.clicking ? 0.34 : 0.25;

  return (
    <div
      style={{
        position: 'absolute',
        left: p.x,
        top: p.y + p.liftY,
        opacity: p.opacity,
        pointerEvents: 'none',
        zIndex: 45,
        transform: `translate(-4px, -4px) rotate(${p.tiltDeg.toFixed(2)}deg) scale(${p.scale.toFixed(4)})`,
        transformOrigin: '4px 4px',
        filter: `drop-shadow(0 ${shadowY}px ${shadowBlur}px rgba(0, 0, 0, ${shadowAlpha}))`,
      }}
    >
      {/* Subtle concentric click ring ripple */}
      {p.clickPulse > 0 && p.clickRippleOpacity > 0.01 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: -22,
              top: -22,
              width: 52,
              height: 52,
              borderRadius: '50%',
              border: `2.5px solid ${rippleColor}`,
              transform: `scale(${(0.28 + p.clickPulse * 1.15).toFixed(3)})`,
              opacity: p.clickRippleOpacity,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: -14,
              top: -14,
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: rippleColor,
              transform: `scale(${(0.2 + p.clickPulse * 0.72).toFixed(3)})`,
              opacity: p.clickRippleOpacity * 0.18,
            }}
          />
        </>
      )}
      <svg width={38} height={44} viewBox="0 0 28 32">
        <path
          d="M 2 2 L 2 25 L 8.2 19.2 L 13.4 29 L 17.4 27 L 12.2 17.4 L 21 17.4 Z"
          fill="#151517"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export const SelectionMarquee: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  frame: number;
  startF: number;
  durF?: number;
  color?: string;
  fill?: string;
  borderRadius?: number;
  cornerHandles?: boolean;
  style?: React.CSSProperties;
}> = ({
  x,
  y,
  width,
  height,
  frame,
  startF,
  durF = 18,
  color = PAPER.accent,
  fill = 'rgba(217, 68, 41, 0.05)',
  borderRadius = 6,
  cornerHandles = true,
  style,
}) => {
  const t = easeOutQuart(prog(frame, startF, durF));
  if (t <= 0.01) return null;
  const w = width * t;
  const h = height * t;
  const handleOp = easeOutCubic(Math.min(1, Math.max(0, (t - 0.55) / 0.45)));

  const handleBase: React.CSSProperties = {
    position: 'absolute',
    width: 8,
    height: 8,
    backgroundColor: '#FBF9F4',
    border: `2px solid ${color}`,
    borderRadius: 1.5,
    opacity: handleOp,
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        border: `2.5px dashed ${color}`,
        backgroundColor: fill,
        borderRadius,
        opacity: Math.min(1, t * 2.4),
        pointerEvents: 'none',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {cornerHandles && (
        <>
          <div style={{ ...handleBase, left: -5, top: -5 }} />
          <div style={{ ...handleBase, right: -5, top: -5 }} />
          <div style={{ ...handleBase, left: -5, bottom: -5 }} />
          <div style={{ ...handleBase, right: -5, bottom: -5 }} />
        </>
      )}
    </div>
  );
};

export const DarkCallout: React.FC<{
  title: string;
  sub?: string;
  frame: number;
  startF: number;
  durF?: number;
  caret?: 'top' | 'bottom' | 'left' | 'right' | 'none';
  caretOffset?: string;
  accentDot?: boolean;
  accentColor?: string;
  style?: React.CSSProperties;
}> = ({
  title,
  sub,
  frame,
  startF,
  durF = 16,
  caret = 'bottom',
  caretOffset = '50%',
  accentDot = false,
  accentColor = PAPER.accent,
  style,
}) => {
  const pop = anticipatePop(frame, startF, durF);
  if (pop.opacity <= 0.01) return null;

  const originMap: Record<NonNullable<typeof caret>, string> = {
    bottom: `${caretOffset} 100%`,
    top: `${caretOffset} 0%`,
    left: `0% ${caretOffset}`,
    right: `100% ${caretOffset}`,
    none: '50% 50%',
  };

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        flexDirection: 'column',
        gap: 4,
        backgroundColor: PAPER.tooltipBg,
        color: PAPER.tooltipText,
        border: '1px solid rgba(255, 255, 255, 0.08)',
        padding: sub ? '15px 24px' : '12px 22px',
        borderRadius: 12,
        boxShadow: '0 16px 38px rgba(0, 0, 0, 0.24), 0 2px 6px rgba(0, 0, 0, 0.14)',
        fontFamily: FONT_SANS,
        opacity: pop.opacity,
        transform: pop.transform,
        transformOrigin: originMap[caret],
        ...style,
      }}
    >
      {caret === 'top' && (
        <div
          style={{
            position: 'absolute',
            top: -8,
            left: caretOffset,
            transform: 'translateX(-50%) rotate(45deg)',
            width: 16,
            height: 16,
            backgroundColor: PAPER.tooltipBg,
            borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        />
      )}
      {caret === 'left' && (
        <div
          style={{
            position: 'absolute',
            left: -8,
            top: caretOffset,
            transform: 'translateY(-50%) rotate(45deg)',
            width: 16,
            height: 16,
            backgroundColor: PAPER.tooltipBg,
            borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        />
      )}
      {caret === 'right' && (
        <div
          style={{
            position: 'absolute',
            right: -8,
            top: caretOffset,
            transform: 'translateY(-50%) rotate(45deg)',
            width: 16,
            height: 16,
            backgroundColor: PAPER.tooltipBg,
            borderRight: '1px solid rgba(255, 255, 255, 0.08)',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        />
      )}

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: '-0.01em',
          lineHeight: 1.25,
          whiteSpace: 'nowrap',
        }}
      >
        {accentDot && (
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              backgroundColor: accentColor,
              flexShrink: 0,
            }}
          />
        )}
        <span>{title}</span>
      </div>
      {sub && (
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            fontSize: 20,
            fontFamily: FONT_MONO,
            color: PAPER.tooltipMuted,
            letterSpacing: '0.01em',
            whiteSpace: 'nowrap',
          }}
        >
          {sub}
        </div>
      )}

      {caret === 'bottom' && (
        <div
          style={{
            position: 'absolute',
            bottom: -8,
            left: caretOffset,
            transform: 'translateX(-50%) rotate(45deg)',
            width: 16,
            height: 16,
            backgroundColor: PAPER.tooltipBg,
            borderRight: '1px solid rgba(255, 255, 255, 0.08)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        />
      )}
    </div>
  );
};

export const HighlightSweep: React.FC<{
  frame: number;
  startF: number;
  durF?: number;
  color?: string;
  skewDeg?: number;
  style?: React.CSSProperties;
}> = ({
  frame,
  startF,
  durF = 20,
  color = PAPER.amberCell,
  skewDeg = -2,
  style,
}) => {
  const t = easeOutQuart(prog(frame, startF, durF));
  if (t <= 0.005) return null;
  return (
    <div
      style={{
        position: 'absolute',
        backgroundColor: color,
        borderRadius: 4,
        transformOrigin: 'left center',
        transform: `skewX(${skewDeg}deg) scaleX(${t.toFixed(4)})`,
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
};

/* ============================================================================
 * 4. EDITORIAL SUBTITLE — Crisp Single-Line Caption at bottom: 56px (3:4 safe)
 * ============================================================================ */

export interface SubtitleCue {
  text: string;
  localStartFrame: number;
  localEndFrame: number;
}

export const EditorialSubtitle: React.FC<{
  frame: number;
  subtitles: SubtitleCue[];
  surface: SurfaceName;
  bottom?: number;
  freezeFrame?: number;
}> = ({ frame, subtitles, surface, bottom = 56, freezeFrame }) => {
  const effFrame = freezeFrame !== undefined ? Math.min(frame, freezeFrame) : frame;
  if (!subtitles.length) return null;

  // Bridge short intra-scene breath pauses (<= 18f, ~0.60s) so subtitles stay rock-steady
  // without blinking out and back in between consecutive clauses.
  const MAX_BRIDGE_GAP = 18;
  const FADE_IN_F = 5;
  const FADE_OUT_F = 5;

  // Prefer the latest cue whose active window contains effFrame so adjacent cues switch cleanly
  let activeIndex = -1;
  for (let i = subtitles.length - 1; i >= 0; i--) {
    const s = subtitles[i];
    if (effFrame >= s.localStartFrame && effFrame < s.localEndFrame) {
      activeIndex = i;
      break;
    }
  }

  // If effFrame falls in a gap after cue i:
  // - If the gap to cue i+1 is <= MAX_BRIDGE_GAP, hold cue i solidly right up to next.localStartFrame.
  // - Otherwise (long silence or scene tail), allow a clean FADE_OUT_F fade-out.
  let isLongGapTail = false;
  if (activeIndex === -1) {
    for (let i = subtitles.length - 1; i >= 0; i--) {
      const s = subtitles[i];
      const next = subtitles[i + 1];
      const nextStart = next ? next.localStartFrame : Infinity;
      const gapToNext = nextStart - s.localEndFrame;
      if (effFrame >= s.localEndFrame && effFrame < nextStart) {
        if (gapToNext <= MAX_BRIDGE_GAP) {
          activeIndex = i;
          isLongGapTail = false;
        } else if (effFrame < s.localEndFrame + FADE_OUT_F) {
          activeIndex = i;
          isLongGapTail = true;
        }
        break;
      }
    }
  }

  if (activeIndex === -1) return null;
  const active = subtitles[activeIndex];
  const prev = activeIndex > 0 ? subtitles[activeIndex - 1] : undefined;
  const gapFromPrev = prev ? active.localStartFrame - prev.localEndFrame : Infinity;
  // Only fade in on the first cue of a scene or after a real long silence (> MAX_BRIDGE_GAP).
  // On contiguous or bridged cue switches, swap text cleanly at opacity = 1 (zero blink / zero jump).
  const needsFadeIn = gapFromPrev > MAX_BRIDGE_GAP;

  const enterT = needsFadeIn
    ? easeOutCubic(prog(effFrame, active.localStartFrame, FADE_IN_F))
    : 1;
  const exitFade = isLongGapTail
    ? 1 - prog(effFrame, active.localEndFrame, FADE_OUT_F)
    : 1;
  const op = clamp01(Math.min(enterT, exitFade));
  const slideY = needsFadeIn ? (1 - enterT) * 4 : 0;

  const isPaper = surface === 'paper';
  // Gently adapt font size if a cue is unusually long so single-line never clips horizontally
  const charCount = Array.from(active.text).length;
  const fontSize = charCount > 24 ? 27 : charCount > 20 ? 30 : 32;

  return (
    <div
      style={{
        position: 'absolute',
        left: CANVAS.marginX - 20,
        right: CANVAS.marginX - 20,
        bottom,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
        opacity: op,
        transform: `translate3d(0px, ${slideY.toFixed(2)}px, 0px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize,
          fontWeight: 500,
          letterSpacing: '0.02em',
          lineHeight: 1.35,
          textAlign: 'center',
          whiteSpace: 'nowrap',
          color: isPaper ? '#181715' : '#F3EFE7',
          textShadow: isPaper
            ? '0 2px 12px rgba(244,241,234,0.98), 0 0 22px rgba(244,241,234,0.95)'
            : '0 2px 14px rgba(0,0,0,0.94), 0 0 22px rgba(0,0,0,0.88)',
          padding: '4px 18px',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. PERSISTENT SCORE CARD — Reusable Realistic CET-6 Score & 5-Slot OMR Card
 * Mounted identically in Scene 1 (480 + 5 red crosses) and Scene 8 (flips to
 * 5 vermilion checkmarks + 480 rolls up to 550) for continuous spatial payoff.
 * ============================================================================ */

export interface ScoreCardSlot {
  q: string;
  label: string;
  flipped: boolean;
  /** 0 = red cross, 1 = vermilion checkmark (continuous deterministic flip progress). */
  flipProgress: number;
}

export const DEFAULT_SCORE_CARD_SLOTS: ScoreCardSlot[] = [
  { q: 'Q18', label: '选项长度', flipped: false, flipProgress: 0 },
  { q: 'Q21', label: '同义替换', flipped: false, flipProgress: 0 },
  { q: 'Q47', label: '因果定位', flipped: false, flipProgress: 0 },
  { q: 'Q51', label: '绝对排除', flipped: false, flipProgress: 0 },
  { q: 'Q54', label: '态度克制', flipped: false, flipProgress: 0 },
];

export interface PersistentScoreCardProps {
  score: number;
  slots: ScoreCardSlot[];
  targetScore?: number;
  /** 'absolute' = score/710 (e.g. 480->550); 'delta' = universal +0 -> +70 分 gain mode. */
  mode?: 'absolute' | 'delta';
  /** Optional vertical spin-blur px from rollValue() when score rolls mechanically. */
  scoreSpeedBlur?: number;
  /** Optional surface context (card itself stays authentic archival exam paper). */
  surface?: SurfaceName;
  /** Optional custom status stamp text overriding the dynamic delta badge. */
  badgeText?: string;
  /** Optional 0..4 slot index to emphasize subtly. */
  highlightSlotIndex?: number;
  width?: number;
  style?: React.CSSProperties;
}

export const PersistentScoreCard: React.FC<PersistentScoreCardProps> = ({
  score,
  slots,
  targetScore = 550,
  mode = 'absolute',
  scoreSpeedBlur = 0,
  surface = 'paper',
  badgeText,
  highlightSlotIndex,
  width = 888,
  style,
}) => {
  const isDelta = mode === 'delta';
  const safeSlots = slots.length > 0 ? slots : DEFAULT_SCORE_CARD_SLOTS;
  const roundedScore = Math.round(score);
  const gap = Math.max(0, targetScore - roundedScore);

  const solvedCount = safeSlots.filter(
    (s) => clamp01(s.flipProgress) >= 0.5 || (s.flipped && s.flipProgress >= 0.5)
  ).length;
  const remainingCount = Math.max(0, safeSlots.length - solvedCount);
  const allFlipped = solvedCount >= safeSlots.length;
  const reachedTarget = roundedScore >= targetScore;
  const isAchieved = allFlipped || reachedTarget;

  // Calibrated ruler:
  // - absolute mode spans 420..620 so 480 (30%) -> 550 (65%) sweeps across center
  // - delta mode maps 0 -> targetScore cleanly across 25% -> 75%
  const scaleMin = 420;
  const scaleMax = 620;
  const baselinePct = isDelta
    ? 25
    : clamp01((480 - scaleMin) / (scaleMax - scaleMin)) * 100;
  const targetPct = isDelta
    ? 75
    : clamp01((targetScore - scaleMin) / (scaleMax - scaleMin)) * 100;
  const scorePct = isDelta
    ? lerp(baselinePct, targetPct, clamp01(score / Math.max(1, targetScore)))
    : clamp01((score - scaleMin) / (scaleMax - scaleMin)) * 100;

  const isLab = surface === 'lab';
  const statusLabel =
    badgeText ??
    (isAchieved ? '目标达成' : `差 ${gap} 分 · ${remainingCount} 题`);
  const scoreDisplay = isDelta ? `+${roundedScore}` : `${roundedScore}`;
  const denominatorDisplay = isDelta ? `/ +${targetScore} 分` : '/ 710';
  const isMoving = isDelta ? score > 0.5 || reachedTarget : score > 480.5 || reachedTarget;

  return (
    <div
      style={{
        position: 'relative',
        width,
        backgroundColor: PAPER.card,
        color: PAPER.ink,
        borderRadius: 12,
        border: `1px solid ${isLab ? 'rgba(243,239,231,0.16)' : 'rgba(23,23,23,0.12)'}`,
        boxShadow: isLab
          ? '0 22px 56px rgba(0, 0, 0, 0.46), 0 2px 8px rgba(0, 0, 0, 0.28)'
          : '0 12px 34px rgba(28, 24, 18, 0.055), 0 1px 3px rgba(28, 24, 18, 0.035)',
        padding: '36px 40px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Whisper-Clean Minimalist Header (h = 42px) */}
      <div
        style={{
          height: 42,
          paddingBottom: 14,
          boxSizing: 'border-box',
          borderBottom: '1px solid rgba(23, 23, 23, 0.09)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 500,
            letterSpacing: '0.04em',
            color: PAPER.muted,
            lineHeight: 1.2,
          }}
        >
          全国大学英语六级考试
        </div>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 20,
            fontWeight: isAchieved ? 600 : 500,
            letterSpacing: '0.03em',
            fontVariantNumeric: 'tabular-nums',
            color: isAchieved ? PAPER.accent : PAPER.soft,
            lineHeight: 1.2,
          }}
        >
          {statusLabel}
        </div>
      </div>

      {/* Giant Editorial Score Readout (mt = 22px, h = 104px -> y = 101..205 inside card) */}
      <div
        style={{
          marginTop: 22,
          height: 104,
          display: 'flex',
          alignItems: 'baseline',
          gap: 38,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 112,
            fontWeight: 700,
            lineHeight: '104px',
            letterSpacing: '-0.03em',
            fontVariantNumeric: 'tabular-nums',
            color: reachedTarget ? PAPER.accent : PAPER.ink,
            filter:
              scoreSpeedBlur > 0.12
                ? `blur(${scoreSpeedBlur.toFixed(2)}px)`
                : undefined,
            transform:
              scoreSpeedBlur > 0.12
                ? `scaleY(${(1 + scoreSpeedBlur * 0.025).toFixed(4)})`
                : undefined,
            transformOrigin: '50% 60%',
          }}
        >
          {scoreDisplay}
        </div>

        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 24,
            fontWeight: 500,
            letterSpacing: '0.02em',
            color: PAPER.soft,
            lineHeight: 1,
          }}
        >
          {denominatorDisplay}
        </span>
      </div>

      {/* Ultra-Thin Calibrated Ruler (mt = 18px, h = 30px) */}
      <div style={{ position: 'relative', marginTop: 18 }}>
        {/* 4px Track */}
        <div
          style={{
            position: 'relative',
            height: 4,
            borderRadius: 2,
            backgroundColor: 'rgba(23, 23, 23, 0.09)',
          }}
        >
          {/* Clipped fill bar */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            {/* Baseline 480 quiet fill */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: `${Math.min(scorePct, baselinePct).toFixed(2)}%`,
                backgroundColor: 'rgba(23, 23, 23, 0.18)',
              }}
            />
            {/* Vermilion gain segment from 480 -> current score */}
            {scorePct > baselinePct && (
              <div
                style={{
                  position: 'absolute',
                  left: `${baselinePct.toFixed(2)}%`,
                  top: 0,
                  bottom: 0,
                  width: `${(scorePct - baselinePct).toFixed(2)}%`,
                  backgroundColor: PAPER.accent,
                }}
              />
            )}
          </div>

          {/* Minimal hairline tick at 480 */}
          <div
            style={{
              position: 'absolute',
              left: `${baselinePct.toFixed(2)}%`,
              top: -3,
              transform: 'translateX(-50%)',
              width: 1,
              height: 10,
              backgroundColor: 'rgba(23, 23, 23, 0.24)',
            }}
          />

          {/* Minimal hairline tick at 550 */}
          <div
            style={{
              position: 'absolute',
              left: `${targetPct.toFixed(2)}%`,
              top: -3,
              transform: 'translateX(-50%)',
              width: 1.5,
              height: 10,
              backgroundColor: reachedTarget
                ? PAPER.accent
                : 'rgba(217, 68, 41, 0.42)',
            }}
          />

          {/* Single Red/Dark Precision Needle moving from 480 to 550 */}
          <div
            style={{
              position: 'absolute',
              left: `${scorePct.toFixed(2)}%`,
              top: -6,
              transform: 'translateX(-50%)',
              width: 4,
              height: 16,
              borderRadius: 2,
              backgroundColor: isMoving ? PAPER.accent : PAPER.ink,
              boxShadow: `0 0 0 2px ${PAPER.card}`,
            }}
          />
        </div>

        {/* Minimal Ruler Labels */}
        <div
          style={{
            position: 'relative',
            height: 16,
            marginTop: 10,
            fontFamily: FONT_MONO,
            fontSize: 14,
            lineHeight: '16px',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span
            style={{
              position: 'absolute',
              left: `${baselinePct.toFixed(2)}%`,
              transform: 'translateX(-50%)',
              color: PAPER.soft,
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}
          >
            {isDelta ? '当前' : '480'}
          </span>
          <span
            style={{
              position: 'absolute',
              left: `${targetPct.toFixed(2)}%`,
              transform: 'translateX(-50%)',
              color: reachedTarget ? PAPER.accent : PAPER.muted,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {isDelta ? `+${targetScore} 分` : targetScore}
          </span>
        </div>
      </div>

      {/* 5 Clean Minimalist Answer-Sheet Slots (mt = 24px, h = 130px) */}
      <div
        style={{
          marginTop: 24,
          display: 'grid',
          gridTemplateColumns: `repeat(${safeSlots.length}, minmax(0, 1fr))`,
          gap: 14,
        }}
      >
        {safeSlots.map((slot, idx) => {
          const p = clamp01(slot.flipProgress);
          const showCheck = p >= 0.5;
          const isHighlighted = highlightSlotIndex === idx;

          // Tactile 3D card-flip around vertical axis with subtle pop on landing
          const angleDeg =
            p < 0.5
              ? lerp(0, 90, easeInOutCubic(p * 2))
              : lerp(-90, 0, easeInOutCubic((p - 0.5) * 2));
          const flipScale =
            p <= 0.001 || p >= 0.999
              ? 1
              : p < 0.5
              ? lerp(1, 0.93, easeOutCubic(p * 2))
              : p < 0.8
              ? lerp(0.93, 1.045, easeOutCubic((p - 0.5) / 0.3))
              : lerp(1.045, 1.0, easeInOutCubic((p - 0.8) / 0.2));

          return (
            <div
              key={`${slot.q}-${idx}`}
              style={{
                position: 'relative',
                height: 130,
                boxSizing: 'border-box',
                borderRadius: 10,
                backgroundColor: showCheck
                  ? '#FFFFFF'
                  : 'rgba(23, 23, 23, 0.015)',
                border: showCheck
                  ? '1px solid rgba(217, 68, 41, 0.34)'
                  : isHighlighted
                  ? '1px solid rgba(23, 23, 23, 0.32)'
                  : '1px solid rgba(23, 23, 23, 0.10)',
                padding: '13px 10px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: showCheck
                  ? '0 4px 14px rgba(217, 68, 41, 0.07)'
                  : 'none',
                transform: `perspective(600px) rotateY(${angleDeg.toFixed(
                  2
                )}deg) scale(${flipScale.toFixed(4)})`,
                transformOrigin: '50% 50%',
              }}
            >
              {/* Monospace Question Number */}
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  lineHeight: '16px',
                  color: showCheck ? PAPER.ink : PAPER.soft,
                }}
              >
                {slot.q}
              </div>

              {/* Generous Clean ✗ -> Vermilion ✓ Mark (+ subtle +14.2 only when flipped) */}
              <div
                style={{
                  height: 58,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                }}
              >
                {showCheck ? (
                  <>
                    <svg width={34} height={34} viewBox="0 0 48 48">
                      <path
                        d="M 9 25.5 Q 15 31.8 19.5 36.2 Q 28.5 23.8 40 11"
                        fill="none"
                        stroke={PAPER.accent}
                        strokeWidth="5.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 13,
                        fontWeight: 600,
                        lineHeight: '14px',
                        letterSpacing: '0.02em',
                        color: PAPER.accent,
                        opacity: 0.86,
                      }}
                    >
                      +14.2
                    </span>
                  </>
                ) : (
                  <svg width={32} height={32} viewBox="0 0 44 44">
                    <path
                      d="M 11 11 L 33 33 M 33 11 L 11 33"
                      fill="none"
                      stroke={PAPER.crossRed}
                      strokeWidth="4.2"
                      strokeLinecap="round"
                      opacity={0.76}
                    />
                  </svg>
                )}
              </div>

              {/* Quiet Chinese Skill Label */}
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 16,
                  fontWeight: showCheck ? 500 : 400,
                  lineHeight: '18px',
                  color: showCheck ? PAPER.ink : PAPER.muted,
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                  letterSpacing: '0.02em',
                }}
              >
                {slot.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
