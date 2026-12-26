import React from 'react';
import { FONT_MONO, FONT_SANS, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCheck, HandCross } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/**
 * Editorial Proof / Step Block for EP11 (warm paper or obsidian lab).
 * Clean hairline left rule, subtle wash, zero heavy box clutter.
 */
export const ProofStepCard: React.FC<{
  surface: SurfaceName;
  frame: number;
  enterF: number;
  stepNum: string;
  title: string;
  accentTitle?: string;
  highlight?: boolean;
  checkF?: number;
  crossF?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  surface,
  frame,
  enterF,
  stepNum,
  title,
  accentTitle,
  highlight = false,
  checkF,
  crossF,
  children,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;
  const bg = highlight
    ? isPaper
      ? 'rgba(217, 68, 41, 0.065)'
      : 'rgba(229, 75, 48, 0.11)'
    : isPaper
    ? 'rgba(255, 255, 255, 0.52)'
    : 'rgba(243, 239, 231, 0.045)';

  const t = easeOutQuart(prog(frame, enterF, 16));
  if (t <= 0.01) return null;

  return (
    <div
      style={{
        position: 'relative',
        padding: '18px 24px 20px 26px',
        borderRadius: 12,
        backgroundColor: bg,
        border: `1px solid ${highlight ? accent : rule}`,
        borderLeft: `5px solid ${highlight ? accent : ink}`,
        opacity: t,
        transform: `translateY(${lerp(14, 0, t).toFixed(1)}px)`,
        ...style,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 700,
              color: accent,
              lineHeight: 1,
            }}
          >
            {stepNum}
          </span>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 27,
              fontWeight: 700,
              color: ink,
              lineHeight: 1.2,
            }}
          >
            {title}
          </span>
          {accentTitle && (
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 23,
                fontWeight: 600,
                color: accent,
                marginLeft: 4,
              }}
            >
              {accentTitle}
            </span>
          )}
        </div>

        {checkF !== undefined && frame >= checkF && (
          <HandCheck size={34} frame={frame} startF={checkF} durF={12} color={accent} strokeWidth={5.2} />
        )}
        {crossF !== undefined && frame >= crossF && (
          <HandCross size={32} frame={frame} startF={crossF} durF={12} color={accent} strokeWidth={5.0} />
        )}
      </div>

      <div>{children}</div>
    </div>
  );
};

/**
 * Minimalist Upper/Lower Bound Squeeze Diagram on Obsidian Lab.
 * mode='down': y, z at top -> y ∧ z (glb) in middle -> x at bottom.
 * mode='up'  : z at top -> x ∨ y (lub) in middle -> x, y at bottom.
 */
export const SqueezeMiniDiagram: React.FC<{
  mode: 'down' | 'up';
  frame: number;
  enterF: number;
  splitF: number;
  lockF: number;
}> = ({ mode, frame, enterF, splitF, lockF }) => {
  const baseT = easeOutQuart(prog(frame, enterF, 16));
  const splitT = easeOutCubic(prog(frame, splitF, 16));
  const lockT = easeOutCubic(prog(frame, lockF, 16));

  const w = 266;
  const h = 236;

  // Coordinates for down-squeeze vs up-squeeze
  const isDown = mode === 'down';
  const cx = 133;
  const topY = 34;
  const midY = 118;
  const botY = 202;
  const leftX = 48;
  const rightX = 218;

  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        flexShrink: 0,
        opacity: baseT,
        transform: `scale(${lerp(0.94, 1, baseT).toFixed(4)})`,
      }}
    >
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        style={{ position: 'absolute', inset: 0, overflow: 'visible', zIndex: 1 }}
      >
        {isDown ? (
          <>
            {/* Structural edges: y ∧ z -> y and y ∧ z -> z */}
            <line
              x1={cx}
              y1={midY}
              x2={leftX}
              y2={topY}
              stroke="rgba(243,239,231,0.34)"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <line
              x1={cx}
              y1={midY}
              x2={rightX}
              y2={topY}
              stroke="rgba(243,239,231,0.34)"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            {/* Dashed hypotheses: x <= y and x <= z */}
            {splitT > 0.01 && (
              <>
                <path
                  d={`M ${cx - 18} ${botY - 8} Q ${leftX - 18} ${midY + 6} ${leftX} ${topY + 24}`}
                  fill="none"
                  stroke={LAB.gold}
                  strokeWidth={2.6}
                  strokeDasharray="6 6"
                  opacity={splitT * 0.9}
                />
                <path
                  d={`M ${cx + 18} ${botY - 8} Q ${rightX + 18} ${midY + 6} ${rightX} ${topY + 24}`}
                  fill="none"
                  stroke={LAB.gold}
                  strokeWidth={2.6}
                  strokeDasharray="6 6"
                  opacity={splitT * 0.9}
                />
              </>
            )}
            {/* Forced conclusion: x <= y ∧ z */}
            {lockT > 0.01 && (
              <line
                x1={cx}
                y1={botY - 22}
                x2={cx}
                y2={midY + 26}
                stroke={LAB.accent}
                strokeWidth={4.2}
                strokeLinecap="round"
                strokeDasharray={60}
                strokeDashoffset={60 * (1 - lockT)}
              />
            )}
          </>
        ) : (
          <>
            {/* Structural edges: x -> x ∨ y and y -> x ∨ y */}
            <line
              x1={leftX}
              y1={botY}
              x2={cx}
              y2={midY}
              stroke="rgba(243,239,231,0.34)"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <line
              x1={rightX}
              y1={botY}
              x2={cx}
              y2={midY}
              stroke="rgba(243,239,231,0.34)"
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            {/* Dashed hypotheses: x <= z and y <= z */}
            {splitT > 0.01 && (
              <>
                <path
                  d={`M ${leftX} ${botY - 24} Q ${leftX - 18} ${midY - 6} ${cx - 18} ${topY + 8}`}
                  fill="none"
                  stroke={LAB.gold}
                  strokeWidth={2.6}
                  strokeDasharray="6 6"
                  opacity={splitT * 0.9}
                />
                <path
                  d={`M ${rightX} ${botY - 24} Q ${rightX + 18} ${midY - 6} ${cx + 18} ${topY + 8}`}
                  fill="none"
                  stroke={LAB.gold}
                  strokeWidth={2.6}
                  strokeDasharray="6 6"
                  opacity={splitT * 0.9}
                />
              </>
            )}
            {/* Forced conclusion: x ∨ y <= z */}
            {lockT > 0.01 && (
              <line
                x1={cx}
                y1={midY - 26}
                x2={cx}
                y2={topY + 22}
                stroke={LAB.accent}
                strokeWidth={4.2}
                strokeLinecap="round"
                strokeDasharray={60}
                strokeDashoffset={60 * (1 - lockT)}
              />
            )}
          </>
        )}
      </svg>

      {/* Nodes */}
      {isDown ? (
        <>
          <DiagramNode x={leftX} y={topY} tex="y" w={48} h={42} tone="normal" />
          <DiagramNode x={rightX} y={topY} tex="z" w={48} h={42} tone="normal" />
          <DiagramNode
            x={cx}
            y={midY}
            tex="y \land z"
            w={98}
            h={46}
            tone={lockT > 0.1 ? 'accent' : 'gold'}
          />
          <DiagramNode
            x={cx}
            y={botY}
            tex="x"
            w={48}
            h={42}
            tone={splitT > 0.1 ? 'gold' : 'normal'}
          />
        </>
      ) : (
        <>
          <DiagramNode
            x={cx}
            y={topY}
            tex="z"
            w={48}
            h={42}
            tone={splitT > 0.1 ? 'gold' : 'normal'}
          />
          <DiagramNode
            x={cx}
            y={midY}
            tex="x \lor y"
            w={98}
            h={46}
            tone={lockT > 0.1 ? 'accent' : 'gold'}
          />
          <DiagramNode x={leftX} y={botY} tex="x" w={48} h={42} tone="normal" />
          <DiagramNode x={rightX} y={botY} tex="y" w={48} h={42} tone="normal" />
        </>
      )}
    </div>
  );
};

const DiagramNode: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  tex: string;
  tone: 'normal' | 'gold' | 'accent';
}> = ({ x, y, w, h, tex, tone }) => {
  const border =
    tone === 'accent'
      ? `2.5px solid ${LAB.accent}`
      : tone === 'gold'
      ? `2px solid ${LAB.gold}`
      : '1.8px solid rgba(243,239,231,0.52)';
  const bg =
    tone === 'accent' ? '#2A1310' : tone === 'gold' ? '#201B11' : '#161820';
  const color = tone === 'accent' ? LAB.accent : tone === 'gold' ? LAB.gold : LAB.ink;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: 10,
        backgroundColor: bg,
        border,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
        boxSizing: 'border-box',
      }}
    >
      <Tex math={tex} size={28} color={color} />
    </div>
  );
};

/* ============================================================================
 * 3D CUBE HASSE DIAGRAM FOR S_30 <-> P({a, b, c}) ON OBSIDIAN LAB
 * 4 clean horizontal levels, 12 edges, zero label/edge collisions.
 * ============================================================================ */

interface CubeNodeDef {
  id: number;
  level: 0 | 1 | 2 | 3;
  x: number;
  y: number;
  subsetTex: string;
  bits: [boolean, boolean, boolean]; // [a(2), b(3), c(5)]
}

const CUBE_NODES: CubeNodeDef[] = [
  { id: 1, level: 0, x: 464, y: 472, subsetTex: '\\varnothing', bits: [false, false, false] },
  { id: 2, level: 1, x: 184, y: 342, subsetTex: '\\{a\\}', bits: [true, false, false] },
  { id: 3, level: 1, x: 464, y: 342, subsetTex: '\\{b\\}', bits: [false, true, false] },
  { id: 5, level: 1, x: 744, y: 342, subsetTex: '\\{c\\}', bits: [false, false, true] },
  { id: 6, level: 2, x: 184, y: 196, subsetTex: '\\{a,b\\}', bits: [true, true, false] },
  { id: 10, level: 2, x: 464, y: 196, subsetTex: '\\{a,c\\}', bits: [true, false, true] },
  { id: 15, level: 2, x: 744, y: 196, subsetTex: '\\{b,c\\}', bits: [false, true, true] },
  { id: 30, level: 3, x: 464, y: 66, subsetTex: '\\{a,b,c\\}', bits: [true, true, true] },
];

const CUBE_EDGES: Array<{ from: number; to: number; level: 1 | 2 | 3 }> = [
  { from: 1, to: 2, level: 1 },
  { from: 1, to: 3, level: 1 },
  { from: 1, to: 5, level: 1 },
  { from: 2, to: 6, level: 2 },
  { from: 2, to: 10, level: 2 },
  { from: 3, to: 6, level: 2 },
  { from: 3, to: 15, level: 2 },
  { from: 5, to: 10, level: 2 },
  { from: 5, to: 15, level: 2 },
  { from: 6, to: 30, level: 3 },
  { from: 10, to: 30, level: 3 },
  { from: 15, to: 30, level: 3 },
];

export const CubeHasseS30: React.FC<{
  frame: number;
  level0F: number;
  level1F: number;
  level2F: number;
  level3F: number;
}> = ({ frame, level0F, level1F, level2F, level3F }) => {
  const width = 928;
  const height = 540;
  const levelStart: Record<0 | 1 | 2 | 3, number> = {
    0: level0F,
    1: level1F,
    2: level2F,
    3: level3F,
  };
  const nodeMap = new Map(CUBE_NODES.map((n) => [n.id, n]));

  return (
    <div style={{ position: 'relative', width, height }}>
      {/* SVG Edges */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0, overflow: 'visible', zIndex: 1 }}
      >
        {CUBE_EDGES.map((e) => {
          const a = nodeMap.get(e.from)!;
          const b = nodeMap.get(e.to)!;
          const startF = levelStart[e.level];
          const t = easeOutCubic(prog(frame, startF, 16));
          if (t <= 0.01) return null;
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const isFresh = frame >= startF && frame < startF + 75;
          return (
            <line
              key={`${e.from}-${e.to}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={isFresh ? LAB.gold : 'rgba(243,239,231,0.30)'}
              strokeWidth={isFresh ? 3.2 : 2.3}
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - t)}
              opacity={clamp01(t * 1.1)}
            />
          );
        })}
      </svg>

      {/* Solid-filled dual-label node tiles (divisor + subset + 3 switch dots) */}
      {CUBE_NODES.map((n) => {
        const startF = levelStart[n.level];
        const enterT = easeOutQuart(prog(frame, startF, 14));
        if (enterT <= 0.01) return null;
        const pop = anticipatePop(frame, startF, 14, {
          alreadyVisible: true,
          dipScale: 0.94,
          overshootScale: 1.07,
          crouchY: 2,
        });
        const isActiveLevel =
          (n.level === 0 && frame >= level0F && frame < level1F) ||
          (n.level === 1 && frame >= level1F && frame < level2F) ||
          (n.level === 2 && frame >= level2F && frame < level3F) ||
          (n.level === 3 && frame >= level3F);

        const tileW = n.id === 30 ? 196 : 168;
        const tileH = 74;
        const borderColor = isActiveLevel
          ? n.level === 3
            ? LAB.accent
            : LAB.gold
          : 'rgba(243,239,231,0.42)';
        const bgColor = isActiveLevel
          ? n.level === 3
            ? '#2A1310'
            : '#211C12'
          : '#15171E';

        return (
          <div
            key={n.id}
            style={{
              position: 'absolute',
              left: n.x - tileW / 2,
              top: n.y - tileH / 2,
              width: tileW,
              height: tileH,
              borderRadius: 13,
              backgroundColor: bgColor,
              border: `${isActiveLevel ? 2.6 : 1.8}px solid ${borderColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 14px',
              boxSizing: 'border-box',
              zIndex: 2,
              opacity: enterT,
              transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
            }}
          >
            {/* Left: Divisor number + 3 mini switch LEDs */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, minWidth: 42 }}>
              <Tex
                math={`${n.id}`}
                size={34}
                color={isActiveLevel && n.level === 3 ? LAB.accent : LAB.ink}
              />
              <div style={{ display: 'flex', gap: 4 }}>
                {n.bits.map((on, idx) => (
                  <div
                    key={idx}
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: on ? LAB.accent : 'rgba(243,239,231,0.16)',
                      border: on ? 'none' : '1px solid rgba(243,239,231,0.28)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Subtle vertical divider */}
            <div style={{ width: 1, height: 42, backgroundColor: 'rgba(243,239,231,0.16)' }} />

            {/* Right: Corresponding subset */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <Tex
                math={n.subsetTex}
                size={n.id === 30 ? 27 : 29}
                color={isActiveLevel ? LAB.gold : LAB.ink}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
