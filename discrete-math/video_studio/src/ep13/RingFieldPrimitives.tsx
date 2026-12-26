import React from 'react';
import { FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCheck, HandCross } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

export interface RingTierDef {
  level: number; // 1..5
  name: string;
  axiomLabel: string;
  axiomTex: string;
  revealF: number;
  note?: string;
  goldPassF?: number;
}

/**
 * 5-Tier Ring -> Field Upgrade Tower (Lv.1 bottom -> Lv.5 top) on Obsidian Lab.
 * Visual anchor #1 of EP13 (s02_ring_tower).
 */
export const RingUpgradeTower: React.FC<{
  frame: number;
  tiers: RingTierDef[]; // Ordered Lv.1..Lv.5
  style?: React.CSSProperties;
}> = ({ frame, tiers, style }) => {
  let activeLevel = 0;
  for (const t of tiers) {
    if (frame >= t.revealF) activeLevel = t.level;
  }

  // Render Lv.5 at top down to Lv.1 at bottom
  const displayOrder = [...tiers].sort((a, b) => b.level - a.level);
  const rowH = 142;
  const rowGap = 12;
  const totalH = displayOrder.length * rowH + (displayOrder.length - 1) * rowGap; // 758px

  const levelCenterY = (lvl: number) => {
    const idxFromTop = 5 - lvl;
    return idxFromTop * (rowH + rowGap) + rowH / 2;
  };

  const yBottom = levelCenterY(1);
  const yTop = levelCenterY(5);

  let spineTargetY = yBottom;
  for (let i = 0; i < tiers.length; i++) {
    const cur = tiers[i];
    if (frame >= cur.revealF) {
      if (i === 0) {
        spineTargetY = levelCenterY(1);
      } else {
        const prevY = levelCenterY(tiers[i - 1].level);
        const curY = levelCenterY(cur.level);
        const segT = easeOutQuart(prog(frame, cur.revealF, 18));
        spineTargetY = lerp(prevY, curY, segT);
      }
    }
  }

  const spineX = 32;

  return (
    <div style={{ position: 'relative', width: '100%', height: totalH, ...style }}>
      {/* Vertical spine SVG */}
      <svg
        width={64}
        height={totalH}
        viewBox={`0 0 64 ${totalH}`}
        style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible' }}
      >
        <line
          x1={spineX}
          y1={yTop}
          x2={spineX}
          y2={yBottom}
          stroke={LAB.ruleStrong}
          strokeWidth={3}
          strokeLinecap="round"
        />
        {activeLevel >= 1 && (
          <line
            x1={spineX}
            y1={yBottom}
            x2={spineX}
            y2={spineTargetY}
            stroke={LAB.accent}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        )}
        {activeLevel >= 5 && (
          <path
            d={`M ${spineX - 8} ${yTop - 22} L ${spineX} ${yTop - 34} L ${spineX + 8} ${yTop - 22}`}
            fill="none"
            stroke={LAB.gold}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={easeOutCubic(prog(frame, tiers[4].revealF + 8, 14))}
          />
        )}

        {displayOrder.map((tier) => {
          const cy = levelCenterY(tier.level);
          const lit = frame >= tier.revealF;
          const isCurrent = tier.level === activeLevel;
          const isGoldPass = tier.goldPassF !== undefined && frame >= tier.goldPassF;
          const litT = easeOutQuart(prog(frame, tier.revealF, 14));
          const r = isCurrent ? 15 : lit ? 12 : 8;
          return (
            <g key={tier.level}>
              {isCurrent && (
                <circle
                  cx={spineX}
                  cy={cy}
                  r={24}
                  fill={isGoldPass ? 'rgba(215, 179, 108, 0.22)' : 'rgba(229, 75, 48, 0.18)'}
                  opacity={litT}
                />
              )}
              <circle
                cx={spineX}
                cy={cy}
                r={r}
                fill={isGoldPass ? LAB.gold : isCurrent ? LAB.accent : lit ? LAB.bg : LAB.bgSurface}
                stroke={lit ? (isGoldPass ? LAB.gold : LAB.accent) : LAB.ruleStrong}
                strokeWidth={lit ? 3.5 : 2}
              />
              {lit && (
                <text
                  x={spineX}
                  y={cy + 5}
                  textAnchor="middle"
                  fill={isGoldPass ? '#0B0C0F' : isCurrent ? '#FFFFFF' : LAB.ink}
                  fontSize={14}
                  fontFamily={FONT_MONO}
                  fontWeight={700}
                >
                  {tier.level}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Tier rows */}
      <div
        style={{
          marginLeft: 76,
          display: 'flex',
          flexDirection: 'column',
          gap: rowGap,
        }}
      >
        {displayOrder.map((tier) => {
          const lit = frame >= tier.revealF;
          const isCurrent = tier.level === activeLevel;
          const isGoldPass = tier.goldPassF !== undefined && frame >= tier.goldPassF;
          const revT = easeOutQuart(prog(frame, tier.revealF, 18));

          const pop = lit
            ? anticipatePop(frame, tier.revealF, 14, {
                alreadyVisible: true,
                dipScale: 0.985,
                overshootScale: 1.018,
                crouchY: 2,
              })
            : { scale: 1, y: 0, opacity: 1 };

          const borderColor = isGoldPass
            ? LAB.gold
            : isCurrent
            ? LAB.accent
            : lit
            ? LAB.ruleStrong
            : 'rgba(243, 239, 231, 0.08)';
          const bgColor = isGoldPass
            ? 'rgba(215, 179, 108, 0.11)'
            : isCurrent
            ? 'rgba(229, 75, 48, 0.11)'
            : lit
            ? 'rgba(243, 239, 231, 0.04)'
            : 'rgba(243, 239, 231, 0.015)';

          return (
            <div
              key={tier.level}
              style={{
                height: rowH,
                boxSizing: 'border-box',
                borderRadius: 12,
                border: `${isCurrent || isGoldPass ? 2 : 1}px solid ${borderColor}`,
                backgroundColor: bgColor,
                padding: '14px 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                opacity: lit ? clamp01(0.45 + 0.55 * revT) : 0.28,
                transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
              }}
            >
              {/* Left side: tier level + name + axiom */}
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 9 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 21,
                      fontWeight: 700,
                      color: isGoldPass ? LAB.gold : isCurrent ? LAB.accent : LAB.muted,
                    }}
                  >
                    Lv.{tier.level}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_SERIF,
                      fontSize: 34,
                      fontWeight: 700,
                      color: lit ? (isGoldPass ? LAB.gold : LAB.ink) : LAB.soft,
                      lineHeight: 1.1,
                    }}
                  >
                    {tier.name}
                  </span>
                  {isGoldPass && tier.goldPassF !== undefined && (
                    <HandCheck size={28} frame={frame} startF={tier.goldPassF} durF={10} color={LAB.gold} />
                  )}
                </div>

                {lit ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'nowrap' }}>
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 22,
                        fontWeight: 700,
                        color: isGoldPass ? LAB.gold : isCurrent ? LAB.accent : LAB.gold,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tier.axiomLabel}
                    </span>
                    <Tex math={tier.axiomTex} size={23} color={isCurrent ? LAB.ink : LAB.muted} />
                  </div>
                ) : (
                  <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: LAB.soft }}>
                    待解锁晋级条件…
                  </div>
                )}
              </div>

              {/* Right note */}
              {lit && tier.note && (
                <div
                  style={{
                    width: 216,
                    flexShrink: 0,
                    borderLeft: `1px solid ${LAB.rule}`,
                    paddingLeft: 16,
                    fontFamily: FONT_SANS,
                    fontSize: 21,
                    fontWeight: isGoldPass ? 700 : 500,
                    color: isGoldPass ? LAB.gold : isCurrent ? LAB.ink : LAB.muted,
                    lineHeight: 1.38,
                  }}
                >
                  {tier.note}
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
 * Clean left-ruled proof step block for both Paper & Lab surfaces.
 */
export const StepProofCard: React.FC<{
  surface: SurfaceName;
  frame: number;
  enterF: number;
  stepNum: string;
  title: string;
  warningTag?: string;
  checkF?: number;
  crossF?: number;
  highlight?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  surface,
  frame,
  enterF,
  stepNum,
  title,
  warningTag,
  checkF,
  crossF,
  highlight = false,
  children,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;

  const t = easeOutQuart(prog(frame, enterF, 16));
  if (t <= 0.01) return null;

  const borderLeftColor = highlight ? accent : rule;
  const bg = highlight
    ? isPaper
      ? 'rgba(217, 68, 41, 0.055)'
      : 'rgba(229, 75, 48, 0.09)'
    : isPaper
    ? 'rgba(251, 249, 244, 0.68)'
    : 'rgba(243, 239, 231, 0.035)';

  return (
    <div
      style={{
        width: '100%',
        boxSizing: 'border-box',
        borderLeft: `4.5px solid ${borderLeftColor}`,
        borderTop: `1px solid ${highlight ? accent : isPaper ? PAPER.rule : LAB.rule}`,
        borderRight: `1px solid ${isPaper ? PAPER.rule : LAB.rule}`,
        borderBottom: `1px solid ${isPaper ? PAPER.rule : LAB.rule}`,
        borderRadius: '0 10px 10px 0',
        backgroundColor: bg,
        padding: '16px 22px 18px',
        opacity: t,
        transform: `translateY(${lerp(16, 0, t).toFixed(1)}px)`,
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: accent }}>
            {stepNum}
          </span>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 33, fontWeight: 700, color: ink }}>
            {title}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {warningTag && (
            <span style={{ fontFamily: FONT_SANS, fontSize: 21, fontWeight: 700, color: accent }}>
              {warningTag}
            </span>
          )}
          {checkF !== undefined && frame >= checkF && (
            <HandCheck size={30} frame={frame} startF={checkF} durF={10} color={accent} />
          )}
          {crossF !== undefined && frame >= crossF && (
            <HandCross size={30} frame={frame} startF={crossF} durF={10} color={accent} />
          )}
        </div>
      </div>

      <div style={{ marginTop: 12 }}>{children}</div>
    </div>
  );
};

export interface ModTileSpec {
  val: number;
  role: 'zero' | 'zd' | 'unit';
  subLabel?: string;
}

/**
 * Modular arithmetic ring element strip (Z_6 vs Z_5) on Obsidian Lab.
 */
export const ModRingStrip: React.FC<{
  frame: number;
  titleTex: string;
  subtitle: string;
  tiles: ModTileSpec[];
  enterF: number;
  classifyF: number;
  verdictText: string;
  verdictF: number;
  isField: boolean;
  equationTex?: string;
}> = ({
  frame,
  titleTex,
  subtitle,
  tiles,
  enterF,
  classifyF,
  verdictText,
  verdictF,
  isField,
  equationTex,
}) => {
  const t = easeOutQuart(prog(frame, enterF, 18));
  if (t <= 0.01) return null;

  const classified = frame >= classifyF;
  const verdictT = easeOutCubic(prog(frame, verdictF, 14));

  return (
    <div
      style={{
        width: '100%',
        boxSizing: 'border-box',
        borderRadius: 12,
        border: `1.5px solid ${
          frame >= verdictF ? (isField ? LAB.gold : LAB.accent) : LAB.ruleStrong
        }`,
        backgroundColor:
          frame >= verdictF
            ? isField
              ? 'rgba(215, 179, 108, 0.06)'
              : 'rgba(229, 75, 48, 0.055)'
            : 'rgba(243, 239, 231, 0.03)',
        padding: '20px 24px 22px',
        opacity: t,
        transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
      }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <Tex math={titleTex} size={40} color={isField ? LAB.gold : LAB.ink} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>{subtitle}</span>
        </div>

        {frame >= verdictF && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: verdictT }}>
            <span
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 30,
                fontWeight: 700,
                color: isField ? LAB.gold : LAB.accent,
              }}
            >
              {verdictText}
            </span>
            {isField ? (
              <HandCheck size={30} frame={frame} startF={verdictF} durF={10} color={LAB.gold} />
            ) : (
              <HandCross size={28} frame={frame} startF={verdictF} durF={10} color={LAB.accent} />
            )}
          </div>
        )}
      </div>

      {/* Element tiles */}
      <div
        style={{
          marginTop: 18,
          display: 'grid',
          gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))`,
          gap: 12,
        }}
      >
        {tiles.map((tile) => {
          const isZero = tile.role === 'zero';
          const isZD = classified && tile.role === 'zd';
          const isUnit = classified && tile.role === 'unit';

          const bg = isZD
            ? 'rgba(229, 75, 48, 0.16)'
            : isUnit
            ? 'rgba(215, 179, 108, 0.14)'
            : 'rgba(243, 239, 231, 0.04)';
          const border = isZD
            ? `2px solid ${LAB.accent}`
            : isUnit
            ? `2px solid ${LAB.gold}`
            : `1px solid ${LAB.ruleStrong}`;

          return (
            <div
              key={tile.val}
              style={{
                position: 'relative',
                height: 112,
                borderRadius: 10,
                backgroundColor: bg,
                border,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                opacity: isZero && classified ? 0.5 : 1,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 42,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: isZD ? LAB.accent : isUnit ? LAB.gold : LAB.ink,
                }}
              >
                {tile.val}
              </div>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 19,
                  fontWeight: 600,
                  color: isZD ? LAB.accent : isUnit ? LAB.gold : LAB.muted,
                }}
              >
                {classified ? (tile.subLabel ?? (isZero ? '零元' : isZD ? '零因子' : '可逆')) : '·'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Evidence equation */}
      {equationTex && frame >= classifyF - 60 && (
        <div
          style={{
            marginTop: 16,
            paddingTop: 12,
            borderTop: `1px solid ${LAB.rule}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            opacity: easeOutCubic(prog(frame, Math.max(enterF + 12, classifyF - 50), 16)),
          }}
        >
          <Tex math={equationTex} size={25} color={isField ? LAB.gold : LAB.ink} />
        </div>
      )}
    </div>
  );
};

/**
 * Minimalist geometric plane visualizing units vs zero-divisors in <R x R, oplus, odot>.
 */
export const PairPlaneDiagram: React.FC<{
  frame: number;
  enterF: number;
  unitsF: number;
  zdF: number;
}> = ({ frame, enterF, unitsF, zdF }) => {
  const t = easeOutQuart(prog(frame, enterF, 18));
  if (t <= 0.01) return null;

  const uT = easeOutCubic(prog(frame, unitsF, 18));
  const zT = easeOutCubic(prog(frame, zdF, 18));

  const w = 928;
  const h = 390;
  const cx = 464;
  const cy = 198;

  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        borderRadius: 12,
        border: `1px solid ${LAB.ruleStrong}`,
        backgroundColor: 'rgba(243, 239, 231, 0.025)',
        overflow: 'hidden',
        opacity: t,
        transform: `translateY(${lerp(14, 0, t).toFixed(1)}px)`,
      }}
    >
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
        {/* Four open quadrants: Invertible elements (gold wash) */}
        {uT > 0.01 && (
          <g opacity={uT}>
            <rect x={26} y={24} width={cx - 38} height={cy - 36} rx={8} fill="rgba(215, 179, 108, 0.12)" />
            <rect x={cx + 12} y={24} width={w - cx - 38} height={cy - 36} rx={8} fill="rgba(215, 179, 108, 0.12)" />
            <rect x={26} y={cy + 12} width={cx - 38} height={h - cy - 36} rx={8} fill="rgba(215, 179, 108, 0.12)" />
            <rect x={cx + 12} y={cy + 12} width={w - cx - 38} height={h - cy - 36} rx={8} fill="rgba(215, 179, 108, 0.12)" />
          </g>
        )}

        {/* Base coordinate axes */}
        <line x1={32} y1={cy} x2={w - 32} y2={cy} stroke={LAB.ruleStrong} strokeWidth={2.5} />
        <line x1={cx} y1={24} x2={cx} y2={h - 24} stroke={LAB.ruleStrong} strokeWidth={2.5} />

        {/* Vermilion zero-divisor axes (excluding origin) */}
        {zT > 0.01 && (
          <g opacity={zT}>
            <line x1={40} y1={cy} x2={cx - 14} y2={cy} stroke={LAB.accent} strokeWidth={6} strokeLinecap="round" />
            <line x1={cx + 14} y1={cy} x2={w - 40} y2={cy} stroke={LAB.accent} strokeWidth={6} strokeLinecap="round" />
            <line x1={cx} y1={32} x2={cx} y2={cy - 14} stroke={LAB.accent} strokeWidth={6} strokeLinecap="round" />
            <line x1={cx} y1={cy + 14} x2={cx} y2={h - 32} stroke={LAB.accent} strokeWidth={6} strokeLinecap="round" />
            {/* Sample zero-divisor points */}
            <circle cx={cx + 220} cy={cy} r={8.5} fill={LAB.accent} />
            <circle cx={cx} cy={cy - 108} r={8.5} fill={LAB.accent} />
          </g>
        )}

        {/* Unity point (1, 1) */}
        <circle cx={cx + 135} cy={cy - 78} r={7.5} fill={LAB.gold} opacity={0.95} />

        {/* Origin (0, 0) hollow ring */}
        <circle cx={cx} cy={cy} r={10} fill={LAB.bg} stroke={LAB.ink} strokeWidth={3} />
      </svg>

      {/* KaTeX & crisp labels overlaid */}
      <div style={{ position: 'absolute', left: cx + 150, top: cy - 96 }}>
        <Tex math="(1, 1)\ \text{幺元}" size={25} color={LAB.gold} />
      </div>

      <div style={{ position: 'absolute', left: cx - 86, top: cy + 14 }}>
        <Tex math="(0, 0)" size={24} color={LAB.muted} />
      </div>

      {uT > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: 44,
            top: 40,
            opacity: uT,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: LAB.gold }}>
            四个象限全可逆 ✓
          </span>
          <Tex math="a \neq 0 \;\text{且}\; b \neq 0" size={24} color={LAB.ink} />
          <Tex math="(a, b)^{-1} = \left(\tfrac{1}{a},\, \tfrac{1}{b}\right)" size={24} color={LAB.gold} />
        </div>
      )}

      {zT > 0.05 && (
        <>
          <div style={{ position: 'absolute', left: cx + 195, top: cy + 18, opacity: zT }}>
            <Tex math="(a, 0),\ a \neq 0" size={24} color={LAB.accent} />
          </div>
          <div style={{ position: 'absolute', left: cx + 18, top: 34, opacity: zT }}>
            <Tex math="(0, b),\ b \neq 0" size={24} color={LAB.accent} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: 44,
              bottom: 30,
              opacity: zT,
              fontFamily: FONT_SANS,
              fontSize: 23,
              fontWeight: 700,
              color: LAB.accent,
            }}
          >
            两条红轴（去原点）全为零因子！
          </div>
        </>
      )}
    </div>
  );
};
