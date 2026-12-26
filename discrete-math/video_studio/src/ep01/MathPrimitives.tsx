import React, { useMemo } from 'react';
import katex from '../vendor/katex/katex.mjs';
import '../vendor/katex/katex.min.css';
import { FONT_MONO, FONT_SANS, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCross } from '../vibe/Primitives';

/**
 * Deterministic offline KaTeX LaTeX renderer for Remotion.
 * Renders pure HTML/CSS using bundled Computer Modern Math fonts.
 */
export const Tex: React.FC<{
  math: string;
  size?: number;
  color?: string;
  display?: boolean;
  style?: React.CSSProperties;
}> = ({ math, size = 40, color, display = false, style }) => {
  const html = useMemo(
    () =>
      katex.renderToString(math, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        output: 'html',
      }),
    [math, display]
  );

  return (
    <span
      style={{
        display: display ? 'block' : 'inline-block',
        fontSize: Math.round(size * 0.86), // KaTeX scales .katex by 1.21em
        color,
        lineHeight: 1.15,
        whiteSpace: 'nowrap',
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export const MathTerm: React.FC<{
  kind: 'm' | 'M';
  idx: number;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ kind, idx, size = 44, color, style }) => (
  <Tex math={`${kind}_{${idx}}`} size={size} color={color} style={style} />
);

export type SlotState = 'neutral' | 'vermilion' | 'taken' | 'crossed' | 'dim';

export interface SlotBar8Item {
  idx: number;
  state: SlotState;
  crossStartF?: number;
  popStartF?: number;
  tagTex?: string;
}

/**
 * The persistent 8-slot binary rail (000..111 -> 0..7) with LaTeX m_i / M_i tags.
 */
export const SlotBar8: React.FC<{
  surface: SurfaceName;
  frame: number;
  items: SlotBar8Item[];
  enterStartF?: number;
  showBits?: boolean;
  labelLeft?: React.ReactNode;
  labelRight?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  surface,
  frame,
  items,
  enterStartF = 0,
  showBits = true,
  labelLeft,
  labelRight,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const soft = isPaper ? PAPER.soft : LAB.soft;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;

  const baseT = easeOutQuart(prog(frame, enterStartF, 18));
  const hasAnyTag = items.some((it) => Boolean(it.tagTex));

  return (
    <div
      style={{
        width: '100%',
        opacity: baseT,
        transform: `translateY(${lerp(18, 0, baseT).toFixed(1)}px)`,
        ...style,
      }}
    >
      {(labelLeft || labelRight) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: hasAnyTag ? 48 : 18,
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 500,
            color: muted,
          }}
        >
          <span>{labelLeft ?? ''}</span>
          <span style={{ color: accent, fontWeight: 600 }}>{labelRight ?? ''}</span>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(8, minmax(0, 1fr))',
          gap: 10,
        }}
      >
        {items.map((item) => {
          const bits = item.idx.toString(2).padStart(3, '0');
          const pop =
            item.popStartF !== undefined
              ? anticipatePop(frame, item.popStartF, 14, {
                  alreadyVisible: true,
                  dipScale: 0.94,
                  overshootScale: 1.08,
                  crouchY: 4,
                })
              : { scale: 1, y: 0, opacity: 1 };

          const isVermilion = item.state === 'vermilion';
          const isTaken = item.state === 'taken';
          const isCrossed = item.state === 'crossed';
          const isDim = item.state === 'dim';

          const bg = isVermilion
            ? isPaper
              ? 'rgba(217, 68, 41, 0.12)'
              : 'rgba(229, 75, 48, 0.20)'
            : isTaken
            ? isPaper
              ? 'rgba(23, 23, 23, 0.08)'
              : 'rgba(243, 239, 231, 0.12)'
            : 'transparent';

          const border = isVermilion
            ? `2px solid ${accent}`
            : isTaken
            ? `1.5px solid ${ink}`
            : `1px solid ${rule}`;

          const numColor = isVermilion
            ? accent
            : isCrossed || isDim
            ? soft
            : ink;

          return (
            <div
              key={item.idx}
              style={{
                position: 'relative',
                height: showBits ? 116 : 92,
                borderRadius: 10,
                backgroundColor: bg,
                border,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                opacity: isDim ? 0.36 : isCrossed ? 0.56 : 1,
                transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 40,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: numColor,
                }}
              >
                {item.idx}
              </div>
              {showBits && (
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 18,
                    fontWeight: 500,
                    letterSpacing: '0.06em',
                    color: isVermilion ? accent : muted,
                    opacity: isVermilion ? 0.9 : 0.72,
                  }}
                >
                  {bits}
                </div>
              )}
              {item.tagTex && (
                <div
                  style={{
                    position: 'absolute',
                    top: -34,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Tex math={item.tagTex} size={24} color={isVermilion ? accent : ink} />
                </div>
              )}
              {isCrossed && item.crossStartF !== undefined && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <HandCross
                    size={62}
                    frame={frame}
                    startF={item.crossStartF}
                    durF={12}
                    color={accent}
                    strokeWidth={4.8}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Tactile 3-bit switch row for S02 Intuition on Obsidian Lab (KaTeX literals + binary plates).
 */
export const BitSwitchRow: React.FC<{
  frame: number;
  entries: Array<{
    literalTex: string;
    varName: string;
    bit: 0 | 1;
    revealF: number;
    accentBit?: boolean;
  }>;
  joinTex: '\\land' | '\\lor';
}> = ({ frame, entries, joinTex }) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 22,
      }}
    >
      {entries.map((e, i) => {
        const rev = easeOutCubic(prog(frame, e.revealF, 14));
        const pop = anticipatePop(frame, e.revealF, 14, {
          alreadyVisible: true,
          dipScale: 0.94,
          overshootScale: 1.07,
          crouchY: 3,
        });
        const active = frame >= e.revealF;
        return (
          <React.Fragment key={e.varName}>
            <div
              style={{
                width: 214,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 18,
              }}
            >
              <div style={{ height: 68, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Tex
                  math={e.literalTex}
                  size={66}
                  color={active && e.accentBit ? LAB.accent : LAB.ink}
                />
              </div>

              <div
                style={{
                  width: 2,
                  height: 36,
                  backgroundColor: active ? LAB.accent : LAB.ruleStrong,
                  opacity: clamp01(0.35 + rev * 0.65),
                }}
              />

              <div
                style={{
                  width: 126,
                  height: 126,
                  borderRadius: 16,
                  backgroundColor: active
                    ? e.accentBit
                      ? 'rgba(229, 75, 48, 0.16)'
                      : 'rgba(243, 239, 231, 0.08)'
                    : 'rgba(243, 239, 231, 0.03)',
                  border: active
                    ? e.accentBit
                      ? `2.5px solid ${LAB.accent}`
                      : `2px solid ${LAB.ruleStrong}`
                    : `1px solid ${LAB.rule}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 66,
                    fontWeight: 700,
                    lineHeight: 1,
                    color: active ? (e.accentBit ? LAB.accent : LAB.ink) : LAB.soft,
                    opacity: active ? 1 : 0.28,
                  }}
                >
                  {active ? e.bit : '?'}
                </div>
                <Tex
                  math={`${e.varName} = ${active ? e.bit : '\\cdot'}`}
                  size={22}
                  color={LAB.muted}
                />
              </div>
            </div>

            {i < entries.length - 1 && (
              <div style={{ marginBottom: 158 }}>
                <Tex math={joinTex} size={50} color={LAB.muted} />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
