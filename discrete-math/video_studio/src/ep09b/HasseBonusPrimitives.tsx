import React from 'react';
import { FONT_SANS, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { Tex } from '../ep01/MathPrimitives';

export type BonusNodeTone = 'normal' | 'accent' | 'gold' | 'muted';

export interface BonusNodeDef {
  id: string;
  x: number;
  y: number;
  /** Offline KaTeX math label centered inside the circular medallion */
  labelTex: string;
  tone?: BonusNodeTone;
  popStartF?: number;
  /** If provided, node scales in from 0 at this frame (used for inserting node m) */
  appearStartF?: number;
  /** Optional external side annotation positioned outside edges */
  sideNote?: string;
  sideAlign?: 'left' | 'right';
  sideColor?: string;
  sideRevealF?: number;
}

export interface BonusEdgeDef {
  from: string;
  to: string;
  tone?: 'normal' | 'accent' | 'gold' | 'muted';
  drawStartF?: number;
  highlightStartF?: number;
  /** Optional directional chevron along the edge ('up' = from->to, 'down' = to->from) */
  arrowDir?: 'up' | 'down' | 'none';
  arrowStartF?: number;
  /** Optional dashed / faded state (e.g. Surgery B removing c-d) */
  dashed?: boolean;
  fadeOutStartF?: number;
  width?: number;
}

/**
 * Compute an SVG arrowhead polygon along segment (x1,y1)->(x2,y2) at fractional position t.
 */
function chevronPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  t: number,
  size: number
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;

  const tipX = x1 + dx * t;
  const tipY = y1 + dy * t;
  const backX = tipX - ux * size;
  const backY = tipY - uy * size;
  const wing = size * 0.56;

  const lx = backX + px * wing;
  const ly = backY + py * wing;
  const rx = backX - px * wing;
  const ry = backY - py * wing;
  return `${lx.toFixed(1)},${ly.toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}`;
}

/**
 * Editorial Hasse Diagram for EP09 Bonus:
 * - Crisp SVG cover edges with optional animated directional chevrons (up/down)
 * - Optional edge fade-out / dashed state for surgical deletion demo
 * - Solid-filled circular medallions with centered offline KaTeX (edges never pierce labels)
 */
export const BonusHasseDiagram: React.FC<{
  surface: SurfaceName;
  frame: number;
  width: number;
  height: number;
  nodes: BonusNodeDef[];
  edges: BonusEdgeDef[];
  nodeRadius?: number;
  labelSize?: number;
  enterStartF?: number;
  style?: React.CSSProperties;
}> = ({
  surface,
  frame,
  width,
  height,
  nodes,
  edges,
  nodeRadius = 34,
  labelSize = 36,
  enterStartF = 0,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const soft = isPaper ? PAPER.soft : LAB.soft;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const gold = isPaper ? '#A06A14' : LAB.gold;

  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        opacity: baseIn,
        transform: `translateY(${lerp(12, 0, baseIn).toFixed(1)}px)`,
        ...style,
      }}
    >
      {/* Layer 1: SVG Cover Edges + Optional Directional Chevrons */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'visible',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      >
        {edges.map((e, idx) => {
          const a = nodeMap.get(e.from);
          const b = nodeMap.get(e.to);
          if (!a || !b) return null;

          const drawT =
            e.drawStartF !== undefined
              ? easeOutCubic(prog(frame, e.drawStartF, 16))
              : 1;
          if (drawT <= 0.01) return null;

          const fadeT =
            e.fadeOutStartF !== undefined
              ? easeOutCubic(prog(frame, e.fadeOutStartF, 18))
              : 0;
          const edgeAlpha = lerp(1, 0.16, fadeT);

          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const hlActive =
            e.highlightStartF === undefined ? true : frame >= e.highlightStartF;
          const hlT =
            e.highlightStartF !== undefined
              ? easeOutCubic(prog(frame, e.highlightStartF, 16))
              : 1;

          const baseStroke = isPaper
            ? 'rgba(23, 23, 23, 0.34)'
            : 'rgba(243, 239, 231, 0.32)';
          const mutedStroke = isPaper
            ? 'rgba(23, 23, 23, 0.13)'
            : 'rgba(243, 239, 231, 0.13)';

          const effTone = hlActive ? e.tone ?? 'normal' : 'normal';
          const stroke =
            effTone === 'accent'
              ? accent
              : effTone === 'gold'
              ? gold
              : effTone === 'muted'
              ? mutedStroke
              : baseStroke;

          const sw =
            effTone === 'accent' || effTone === 'gold'
              ? e.width ?? 4.2
              : e.width ?? 2.6;

          const isDown = e.arrowDir === 'down';
          const xStart = isDown ? b.x : a.x;
          const yStart = isDown ? b.y : a.y;
          const xEnd = isDown ? a.x : b.x;
          const yEnd = isDown ? a.y : b.y;

          const arrowActive =
            e.arrowDir &&
            e.arrowDir !== 'none' &&
            (e.arrowStartF === undefined || frame >= e.arrowStartF);
          const arrowT =
            e.arrowStartF !== undefined
              ? easeOutCubic(prog(frame, e.arrowStartF, 18))
              : 1;

          // Position arrowhead cleanly between the two node medallions
          const arrowFrac = lerp(0.36, 0.56, arrowT);
          const arrowColor =
            effTone === 'accent'
              ? accent
              : effTone === 'gold'
              ? gold
              : isPaper
              ? 'rgba(23, 23, 23, 0.56)'
              : 'rgba(243, 239, 231, 0.56)';

          return (
            <g key={`${e.from}-${e.to}-${idx}`} opacity={edgeAlpha}>
              {/* Base structural line */}
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={effTone === 'muted' ? mutedStroke : baseStroke}
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeDasharray={e.dashed ? '9 8' : len}
                strokeDashoffset={e.dashed ? 0 : len * (1 - drawT)}
              />

              {/* Highlight overlay tracing in the active direction */}
              {(effTone === 'accent' || effTone === 'gold') && hlT > 0.01 && !e.dashed && (
                <line
                  x1={xStart}
                  y1={yStart}
                  x2={xEnd}
                  y2={yEnd}
                  stroke={stroke}
                  strokeWidth={sw}
                  strokeLinecap="round"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - hlT)}
                  opacity={clamp01(hlT * 1.15)}
                />
              )}

              {/* Crisp directional chevron */}
              {arrowActive && arrowT > 0.05 && !e.dashed && (
                <polyline
                  points={chevronPoints(xStart, yStart, xEnd, yEnd, arrowFrac, 13)}
                  fill="none"
                  stroke={arrowColor}
                  strokeWidth={3.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={clamp01(arrowT * 1.2)}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Layer 2: Solid-filled circular node medallions */}
      {nodes.map((n) => {
        if (n.appearStartF !== undefined && frame < n.appearStartF) {
          return null;
        }
        const appearT =
          n.appearStartF !== undefined
            ? easeOutQuart(prog(frame, n.appearStartF, 14))
            : 1;

        const tone = n.tone ?? 'normal';
        const pop =
          n.popStartF !== undefined
            ? anticipatePop(frame, n.popStartF, 14, {
                alreadyVisible: true,
                dipScale: 0.93,
                overshootScale: 1.1,
                crouchY: 2,
              })
            : { scale: 1, y: 0, opacity: 1 };

        const fill =
          tone === 'accent'
            ? isPaper
              ? '#FCEAE5'
              : '#2D1410'
            : tone === 'gold'
            ? isPaper
              ? '#F7ECD5'
              : '#241D11'
            : isPaper
            ? PAPER.card
            : '#161820';

        const borderColor =
          tone === 'accent'
            ? accent
            : tone === 'gold'
            ? gold
            : tone === 'muted'
            ? isPaper
              ? 'rgba(23,23,23,0.18)'
              : 'rgba(243,239,231,0.18)'
            : isPaper
            ? 'rgba(23,23,23,0.68)'
            : 'rgba(243,239,231,0.58)';

        const borderW = tone === 'accent' || tone === 'gold' ? 3.2 : 2.2;
        const textColor =
          tone === 'accent'
            ? accent
            : tone === 'gold'
            ? gold
            : tone === 'muted'
            ? soft
            : ink;

        const sideT =
          n.sideNote !== undefined
            ? n.sideRevealF !== undefined
              ? easeOutCubic(prog(frame, n.sideRevealF, 14))
              : 1
            : 0;

        const effScale = pop.scale * lerp(0.4, 1, appearT);

        return (
          <React.Fragment key={n.id}>
            <div
              style={{
                position: 'absolute',
                left: n.x - nodeRadius,
                top: n.y - nodeRadius,
                width: nodeRadius * 2,
                height: nodeRadius * 2,
                borderRadius: '50%',
                backgroundColor: fill,
                border: `${borderW}px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
                zIndex: 2,
                opacity: (tone === 'muted' ? 0.48 : 1) * appearT,
                transform: `translateY(${pop.y.toFixed(1)}px) scale(${effScale.toFixed(4)})`,
              }}
            >
              <Tex math={n.labelTex} size={labelSize} color={textColor} />
            </div>

            {n.sideNote && sideT > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  left:
                    n.sideAlign === 'left'
                      ? n.x - nodeRadius - 186
                      : n.x + nodeRadius + 16,
                  top: n.y - 16,
                  width: 170,
                  textAlign: n.sideAlign === 'left' ? 'right' : 'left',
                  fontFamily: FONT_SANS,
                  fontSize: 24,
                  fontWeight: 600,
                  color: n.sideColor ?? muted,
                  whiteSpace: 'nowrap',
                  opacity: sideT,
                  transform: `translateX(${lerp(n.sideAlign === 'left' ? 10 : -10, 0, sideT).toFixed(1)}px)`,
                  zIndex: 3,
                }}
              >
                {n.sideNote}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
