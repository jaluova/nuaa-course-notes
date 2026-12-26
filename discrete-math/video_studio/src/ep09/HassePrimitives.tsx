import React from 'react';
import { FONT_SANS, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { Tex } from '../ep01/MathPrimitives';

export type NodeTone = 'normal' | 'accent' | 'gold' | 'muted';

export interface HasseNodeDef {
  id: string;
  x: number;
  y: number;
  /** KaTeX math string rendered cleanly centered inside the filled medallion */
  labelTex: string;
  tone?: NodeTone;
  popStartF?: number;
  /** Optional external side annotation (never overlaps edges) */
  sideNote?: string;
  sideAlign?: 'left' | 'right';
  sideColor?: string;
  sideRevealF?: number;
}

export interface HasseEdgeDef {
  from: string;
  to: string;
  tone?: 'normal' | 'accent' | 'gold' | 'muted';
  /** Frame when this edge animates in (stroke-dashoffset) */
  drawStartF?: number;
  /** Frame when this edge transitions into its highlighted tone */
  highlightStartF?: number;
  width?: number;
}

/**
 * Minimalist Editorial Hasse Diagram (SVG edges + solid-filled circular node medallions with KaTeX).
 * Because circular medallions render above SVG edges with solid surface fill, edges NEVER pierce labels.
 */
export const HasseDiagram: React.FC<{
  surface: SurfaceName;
  frame: number;
  width: number;
  height: number;
  nodes: HasseNodeDef[];
  edges: HasseEdgeDef[];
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
  const gold = isPaper ? '#9E6E1E' : LAB.gold;

  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        opacity: baseIn,
        transform: `translateY(${lerp(14, 0, baseIn).toFixed(1)}px)`,
        ...style,
      }}
    >
      {/* Layer 1: Crisp SVG Edges */}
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

          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const hlActive =
            e.highlightStartF === undefined ? true : frame >= e.highlightStartF;
          const hlT =
            e.highlightStartF !== undefined
              ? easeOutCubic(prog(frame, e.highlightStartF, 14))
              : 1;

          const baseStroke = isPaper
            ? 'rgba(23, 23, 23, 0.34)'
            : 'rgba(243, 239, 231, 0.34)';
          const mutedStroke = isPaper
            ? 'rgba(23, 23, 23, 0.14)'
            : 'rgba(243, 239, 231, 0.14)';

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

          return (
            <g key={`${e.from}-${e.to}-${idx}`}>
              {/* Base structural edge */}
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={effTone === 'muted' ? mutedStroke : baseStroke}
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - drawT)}
              />
              {/* Animated accent/gold overlay edge */}
              {(effTone === 'accent' || effTone === 'gold') && hlT > 0.01 && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={stroke}
                  strokeWidth={sw}
                  strokeLinecap="round"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - hlT)}
                  opacity={clamp01(hlT * 1.15)}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Layer 2: Solid-filled circular node medallions with centered KaTeX */}
      {nodes.map((n) => {
        const tone = n.tone ?? 'normal';
        const pop =
          n.popStartF !== undefined
            ? anticipatePop(frame, n.popStartF, 14, {
                alreadyVisible: true,
                dipScale: 0.93,
                overshootScale: 1.09,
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
              ? '#F7EFE0'
              : '#221C11'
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
            ? 'rgba(23,23,23,0.65)'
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
                opacity: tone === 'muted' ? 0.55 : 1,
                transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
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
                      ? n.x - nodeRadius - 178
                      : n.x + nodeRadius + 16,
                  top: n.y - 18,
                  width: 162,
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
