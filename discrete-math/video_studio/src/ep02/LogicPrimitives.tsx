import React from 'react';
import { FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import {
  anticipatePop,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import { HandCheck, HandStrike } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. DOMINO TILE — Single Literal Card (tactile, zero-glow editorial aesthetic)
 * ============================================================================ */

export interface DominoTileProps {
  math: string;
  surface: SurfaceName;
  frame: number;
  enterF?: number;
  tone?: 'normal' | 'accent' | 'gold' | 'dim';
  size?: 'sm' | 'md' | 'lg';
  popStartF?: number;
  label?: string;
  style?: React.CSSProperties;
}

export const DominoTile: React.FC<DominoTileProps> = ({
  math,
  surface,
  frame,
  enterF = 0,
  tone = 'normal',
  size = 'md',
  popStartF,
  label,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const gold = isPaper ? PAPER.accent : LAB.gold;

  const t = easeOutQuart(prog(frame, enterF, 14));
  const pop =
    popStartF !== undefined
      ? anticipatePop(frame, popStartF, 14, {
          alreadyVisible: true,
          dipScale: 0.92,
          overshootScale: 1.07,
          crouchY: 3,
        })
      : { scale: 1, y: 0, opacity: 1 };

  const dims =
    size === 'lg'
      ? { w: 146, h: 162, tex: 58, r: 16 }
      : size === 'sm'
      ? { w: 96, h: 80, tex: 34, r: 10 }
      : { w: 122, h: 128, tex: 46, r: 14 };

  const borderColor =
    tone === 'accent'
      ? accent
      : tone === 'gold'
      ? gold
      : tone === 'dim'
      ? isPaper
        ? PAPER.rule
        : LAB.rule
      : isPaper
      ? PAPER.ruleStrong
      : LAB.ruleStrong;

  const bgColor =
    tone === 'accent'
      ? isPaper
        ? 'rgba(217, 68, 41, 0.11)'
        : 'rgba(229, 75, 48, 0.17)'
      : tone === 'gold'
      ? isPaper
        ? 'rgba(217, 68, 41, 0.08)'
        : 'rgba(215, 179, 108, 0.15)'
      : isPaper
      ? PAPER.card
      : LAB.card;

  const textColor =
    tone === 'accent'
      ? accent
      : tone === 'gold'
      ? gold
      : tone === 'dim'
      ? muted
      : ink;

  return (
    <div
      style={{
        width: dims.w,
        height: dims.h,
        borderRadius: dims.r,
        backgroundColor: bgColor,
        border: `${tone === 'accent' || tone === 'gold' ? 2.5 : 1.5}px solid ${borderColor}`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        opacity: (tone === 'dim' ? 0.42 : 1) * t,
        transform: `translateY(${(lerp(14, 0, t) + pop.y).toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
        boxSizing: 'border-box',
        flexShrink: 0,
        ...style,
      }}
    >
      <Tex math={math} size={dims.tex} color={textColor} />
      {label && (
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: size === 'sm' ? 16 : 20,
            fontWeight: 600,
            color: tone === 'accent' ? accent : tone === 'gold' ? gold : muted,
            letterSpacing: '0.02em',
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. TRIGGER DOMINO STAGE — Visual collision demo for MP / MT / DS on Lab
 *    Left literal card slides & impacts center rule block -> emits right literal
 * ============================================================================ */

export interface TriggerDominoStageProps {
  frame: number;
  stageStartF: number;
  hitStartF: number;
  emitStartF: number;
  numLabel: string;
  zhName: string;
  ruleName: string;
  abbr: string;
  handTex: string;
  formulaLeftTex: string;
  formulaOpTex: string;
  formulaRightTex: string;
  strikeSide?: 'left' | 'right';
  highlightSide?: 'left' | 'right';
  outTex: string;
  caption: React.ReactNode;
}

export const TriggerDominoStage: React.FC<TriggerDominoStageProps> = ({
  frame,
  stageStartF,
  hitStartF,
  emitStartF,
  numLabel,
  zhName,
  ruleName,
  abbr,
  handTex,
  formulaLeftTex,
  formulaOpTex,
  formulaRightTex,
  strikeSide,
  highlightSide,
  outTex,
  caption,
}) => {
  const enterT = easeOutQuart(prog(frame, stageStartF, 18));

  // Hand card rush-in and recoil collision
  const approach = easeOutCubic(prog(frame, hitStartF, 16));
  const recoil = easeInOutCubic(prog(frame, hitStartF + 16, 12));
  const handSlideX = lerp(-44, 18, approach) - lerp(0, 12, recoil);

  // Center formula micro-shake upon impact
  const impactAge = frame - (hitStartF + 12);
  const shakeX =
    impactAge >= 0 && impactAge <= 14
      ? Math.sin(impactAge * 1.45) * Math.exp(-impactAge * 0.24) * 7.5
      : 0;

  const isHit = frame >= hitStartF + 10;
  const emitT = easeOutQuart(prog(frame, emitStartF, 16));
  const emitPop = anticipatePop(frame, emitStartF, 16, {
    alreadyVisible: false,
    dipScale: 0.88,
    overshootScale: 1.09,
    crouchY: 4,
  });

  const leftColor =
    isHit && highlightSide === 'left'
      ? LAB.accent
      : isHit && strikeSide === 'left'
      ? LAB.soft
      : LAB.ink;
  const rightColor =
    isHit && highlightSide === 'right'
      ? LAB.accent
      : isHit && strikeSide === 'right'
      ? LAB.soft
      : LAB.ink;

  return (
    <div
      style={{
        width: '100%',
        opacity: enterT,
        transform: `translateY(${lerp(22, 0, enterT).toFixed(1)}px)`,
      }}
    >
      {/* Header strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          paddingBottom: 22,
          borderBottom: `1px solid ${LAB.ruleStrong}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 38,
              fontWeight: 700,
              color: LAB.accent,
            }}
          >
            {numLabel}
          </span>
          <span
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 52,
              fontWeight: 700,
              color: LAB.ink,
            }}
          >
            {zhName}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.muted }}>
            {ruleName}
          </span>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 36,
              fontWeight: 700,
              color: LAB.gold,
            }}
          >
            {abbr}
          </span>
        </div>
      </div>

      {/* Main Domino Collision Arena */}
      <div
        style={{
          marginTop: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          height: 230,
        }}
      >
        {/* Left: Hand literal card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            opacity: easeOutCubic(prog(frame, hitStartF - 8, 14)),
            transform: `translateX(${handSlideX.toFixed(1)}px)`,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 600,
              color: LAB.accent,
            }}
          >
            手里单文字
          </span>
          <DominoTile
            math={handTex}
            surface="lab"
            frame={frame}
            enterF={hitStartF - 8}
            tone="accent"
            size="lg"
          />
        </div>

        {/* Impact arrow */}
        <div
          style={{
            marginTop: 32,
            opacity: easeOutCubic(prog(frame, hitStartF, 12)),
          }}
        >
          <Tex math="\longrightarrow" size={44} color={LAB.accent} />
        </div>

        {/* Center: Target Formula Block */}
        <div
          style={{
            marginTop: 32,
            padding: '34px 36px',
            borderRadius: 18,
            backgroundColor: isHit ? 'rgba(243, 239, 231, 0.08)' : LAB.card,
            border: `2px solid ${isHit ? LAB.gold : LAB.ruleStrong}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            minWidth: 270,
            transform: `translateX(${shakeX.toFixed(1)}px)`,
          }}
        >
          <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <Tex math={formulaLeftTex} size={62} color={leftColor} />
            {strikeSide === 'left' && isHit && (
              <HandStrike
                width={58}
                height={52}
                frame={frame}
                startF={hitStartF + 14}
                durF={12}
                color={LAB.accent}
                strokeWidth={5.5}
                style={{ left: -6, top: 4 }}
              />
            )}
          </span>
          <Tex math={formulaOpTex} size={56} color={LAB.muted} />
          <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <Tex math={formulaRightTex} size={62} color={rightColor} />
            {strikeSide === 'right' && isHit && (
              <HandStrike
                width={58}
                height={52}
                frame={frame}
                startF={hitStartF + 14}
                durF={12}
                color={LAB.accent}
                strokeWidth={5.5}
                style={{ left: -6, top: 4 }}
              />
            )}
          </span>
        </div>

        {/* Result arrow */}
        <div style={{ marginTop: 32, opacity: emitT }}>
          <Tex math="\Longrightarrow" size={44} color={LAB.gold} />
        </div>

        {/* Right: Emitted new literal card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            opacity: emitPop.opacity,
            transform: emitPop.transform,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 600,
              color: LAB.gold,
            }}
          >
            立刻吐出
          </span>
          <DominoTile
            math={outTex}
            surface="lab"
            frame={frame}
            enterF={emitStartF}
            tone="gold"
            size="lg"
          />
        </div>
      </div>

      {/* Bottom plain-language punchline */}
      <div
        style={{
          marginTop: 72,
          paddingTop: 28,
          borderTop: `1px solid ${LAB.rule}`,
          fontFamily: FONT_SERIF,
          fontSize: 38,
          fontWeight: 700,
          color: LAB.ink,
          textAlign: 'center',
          opacity: easeOutCubic(prog(frame, emitStartF + 6, 16)),
        }}
      >
        {caption}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. PROOF LEDGER — Clean 2-Column Proof Rows (Large KaTeX, active-row focus)
 * ============================================================================ */

export interface ProofRowDef {
  step: string;
  math: string;
  reason: string;
  enterF: number;
  activeUntilF?: number;
  isResult?: boolean;
  isContext?: boolean;
}

export const ProofLedger: React.FC<{
  rows: ProofRowDef[];
  frame: number;
  mathSize?: number;
  rowGap?: number;
}> = ({ rows, frame, mathSize = 38, rowGap = 14 }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: rowGap }}>
      {rows.map((row) => {
        const visible = frame >= row.enterF;
        if (!visible) return null;
        const t = easeOutQuart(prog(frame, row.enterF, 14));
        const isActive =
          row.isResult ||
          (!row.isContext &&
            (row.activeUntilF === undefined || frame < row.activeUntilF));
        const isPast = !row.isResult && !isActive;

        return (
          <div
            key={row.step + row.math}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 22px',
              borderRadius: 12,
              backgroundColor: row.isResult
                ? 'rgba(217, 68, 41, 0.11)'
                : isActive
                ? 'rgba(217, 68, 41, 0.065)'
                : 'rgba(23, 23, 23, 0.025)',
              borderLeft: row.isResult
                ? `5px solid ${PAPER.accent}`
                : isActive
                ? `4px solid ${PAPER.accent}`
                : `3px solid ${PAPER.ruleStrong}`,
              opacity: t * (row.isContext ? 0.62 : isPast ? 0.64 : 1),
              transform: `translateY(${lerp(14, 0, t).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 28,
                  fontWeight: 700,
                  color: isActive || row.isResult ? PAPER.accent : PAPER.soft,
                  width: 44,
                  flexShrink: 0,
                }}
              >
                {row.step}
              </span>
              <Tex
                math={row.math}
                size={mathSize}
                color={row.isResult ? PAPER.accent : PAPER.ink}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 25,
                  fontWeight: isActive || row.isResult ? 600 : 500,
                  color: row.isResult ? PAPER.accent : isActive ? PAPER.ink : PAPER.muted,
                }}
              >
                {row.reason}
              </span>
              {row.isResult && (
                <HandCheck
                  size={34}
                  frame={frame}
                  startF={row.enterF + 10}
                  durF={12}
                  color={PAPER.accent}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 4. DOMINO CHAIN STRIP — Compact horizontal tracker showing ¬z -> ¬y -> ¬x -> ¬w
 * ============================================================================ */

export const DominoChainStrip: React.FC<{
  items: Array<{ math: string; unlockF: number; final?: boolean }>;
  frame: number;
  label?: string;
}> = ({ items, frame, label = '单文字多米诺链' }) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 22px',
        borderRadius: 12,
        backgroundColor: PAPER.card,
        border: `1px solid ${PAPER.ruleStrong}`,
      }}
    >
      <span
        style={{
          fontFamily: FONT_SANS,
          fontSize: 24,
          fontWeight: 700,
          color: PAPER.muted,
        }}
      >
        {label}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {items.map((it, i) => {
          const unlocked = frame >= it.unlockF;
          const pop = unlocked
            ? anticipatePop(frame, it.unlockF, 14, {
                alreadyVisible: true,
                dipScale: 0.9,
                overshootScale: 1.09,
                crouchY: 2,
              })
            : { scale: 1, y: 0, opacity: 1 };
          return (
            <React.Fragment key={it.math}>
              <div
                style={{
                  minWidth: 74,
                  height: 54,
                  padding: '0 14px',
                  borderRadius: 10,
                  backgroundColor: unlocked
                    ? it.final
                      ? PAPER.accent
                      : 'rgba(217, 68, 41, 0.12)'
                    : 'transparent',
                  border: unlocked
                    ? `2px solid ${PAPER.accent}`
                    : `1.5px dashed ${PAPER.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: unlocked ? 1 : 0.36,
                  transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
                }}
              >
                <Tex
                  math={unlocked ? it.math : '?'}
                  size={30}
                  color={unlocked ? (it.final ? '#FFFFFF' : PAPER.accent) : PAPER.soft}
                />
              </div>
              {i < items.length - 1 && (
                <Tex
                  math="\to"
                  size={28}
                  color={clamp01(frame >= items[i + 1].unlockF ? 1 : 0) ? PAPER.accent : PAPER.soft}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
