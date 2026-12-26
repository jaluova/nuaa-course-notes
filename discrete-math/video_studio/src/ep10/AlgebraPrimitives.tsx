import React from 'react';
import { FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCheck, HandOval } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

export interface TowerTierDef {
  level: number;
  name: string;
  alias?: string;
  axiomLabel: string;
  axiomTex: string;
  revealF: number;
  exampleRevealF?: number;
  exampleTex?: string;
  exampleNote?: string;
  exampleStatus?: 'stuck' | 'pass' | 'plain';
}

/**
 * Minimalist vertical 5-tier Group Upgrade Tower (Lv.0 bottom -> Lv.4 top) on Obsidian Lab.
 * Visual anchor #1 of EP10.
 */
export const GroupUpgradeTower: React.FC<{
  frame: number;
  tiers: TowerTierDef[]; // Ordered Lv.0 .. Lv.4 (rendered bottom-up)
  style?: React.CSSProperties;
}> = ({ frame, tiers, style }) => {
  // Determine highest revealed level so far
  let activeLevel = -1;
  for (const t of tiers) {
    if (frame >= t.revealF) activeLevel = t.level;
  }

  // Render Lv.4 at top down to Lv.0 at bottom
  const displayOrder = [...tiers].sort((a, b) => b.level - a.level);
  const rowH = 166;
  const rowGap = 14;
  const totalH = displayOrder.length * rowH + (displayOrder.length - 1) * rowGap;

  // Spine vertical fill progress from Lv.0 center up to activeLevel center
  const levelCenterY = (lvl: number) => {
    const idxFromTop = 4 - lvl;
    return idxFromTop * (rowH + rowGap) + rowH / 2;
  };

  const yBottom = levelCenterY(0);
  const yTop = levelCenterY(4);

  let spineTargetY = yBottom;
  for (let i = 0; i < tiers.length; i++) {
    const cur = tiers[i];
    if (frame >= cur.revealF) {
      if (i === 0) {
        spineTargetY = levelCenterY(0);
      } else {
        const prevY = levelCenterY(i - 1);
        const curY = levelCenterY(i);
        const segT = easeOutQuart(prog(frame, cur.revealF, 18));
        spineTargetY = lerp(prevY, curY, segT);
      }
    }
  }

  const spineX = 34;

  return (
    <div style={{ position: 'relative', width: '100%', height: totalH, ...style }}>
      {/* Vertical spine rail SVG */}
      <svg
        width={68}
        height={totalH}
        viewBox={`0 0 68 ${totalH}`}
        style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible' }}
      >
        {/* Dim track */}
        <line
          x1={spineX}
          y1={yTop}
          x2={spineX}
          y2={yBottom}
          stroke={LAB.ruleStrong}
          strokeWidth={3}
          strokeLinecap="round"
        />
        {/* Lit vermilion spine climbing bottom-up */}
        {activeLevel >= 0 && (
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
        {/* Upward arrowhead at very top once Lv.4 lights up */}
        {activeLevel >= 4 && (
          <path
            d={`M ${spineX - 8} ${yTop - 22} L ${spineX} ${yTop - 34} L ${spineX + 8} ${yTop - 22}`}
            fill="none"
            stroke={LAB.accent}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={easeOutCubic(prog(frame, tiers[4].revealF + 10, 14))}
          />
        )}

        {/* Tier tick nodes */}
        {displayOrder.map((tier) => {
          const cy = levelCenterY(tier.level);
          const lit = frame >= tier.revealF;
          const isCurrent = tier.level === activeLevel;
          const litT = easeOutQuart(prog(frame, tier.revealF, 14));
          const r = isCurrent ? 15 : lit ? 12 : 8;
          return (
            <g key={tier.level}>
              {isCurrent && (
                <circle
                  cx={spineX}
                  cy={cy}
                  r={24}
                  fill="rgba(229, 75, 48, 0.18)"
                  opacity={litT}
                />
              )}
              <circle
                cx={spineX}
                cy={cy}
                r={r}
                fill={isCurrent ? LAB.accent : lit ? LAB.bg : LAB.bgSurface}
                stroke={lit ? (tier.level === 4 && frame >= (tier.exampleRevealF ?? 9999) ? LAB.gold : LAB.accent) : LAB.ruleStrong}
                strokeWidth={lit ? 3.5 : 2}
              />
              {lit && (
                <text
                  x={spineX}
                  y={cy + 5}
                  textAnchor="middle"
                  fill={isCurrent ? '#FFFFFF' : LAB.ink}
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
          marginLeft: 80,
          display: 'flex',
          flexDirection: 'column',
          gap: rowGap,
        }}
      >
        {displayOrder.map((tier) => {
          const lit = frame >= tier.revealF;
          const isCurrent = tier.level === activeLevel;
          const revT = easeOutQuart(prog(frame, tier.revealF, 18));
          const exVisible = tier.exampleRevealF !== undefined && frame >= tier.exampleRevealF;
          const exT = tier.exampleRevealF !== undefined ? easeOutCubic(prog(frame, tier.exampleRevealF, 16)) : 0;

          const pop = lit
            ? anticipatePop(frame, tier.revealF, 14, {
                alreadyVisible: true,
                dipScale: 0.985,
                overshootScale: 1.018,
                crouchY: 2,
              })
            : { scale: 1, y: 0, opacity: 1 };

          const isMaxPass = tier.level === 4 && exVisible;
          const borderColor = isMaxPass
            ? LAB.gold
            : isCurrent
            ? LAB.accent
            : lit
            ? LAB.ruleStrong
            : 'rgba(243, 239, 231, 0.08)';
          const bgColor = isMaxPass
            ? 'rgba(215, 179, 108, 0.10)'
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
                border: `${isCurrent || isMaxPass ? 2 : 1}px solid ${borderColor}`,
                backgroundColor: bgColor,
                padding: '16px 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 18,
                opacity: lit ? clamp01(0.45 + 0.55 * revT) : 0.28,
                transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
              }}
            >
              {/* Left column: Level name + added axiom */}
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 22,
                      fontWeight: 700,
                      color: isMaxPass ? LAB.gold : isCurrent ? LAB.accent : LAB.muted,
                    }}
                  >
                    {tier.level} 级
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_SERIF,
                      fontSize: 36,
                      fontWeight: 700,
                      color: lit ? LAB.ink : LAB.soft,
                      lineHeight: 1.1,
                    }}
                  >
                    {tier.name}
                  </span>
                  {tier.alias && lit && (
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 21,
                        color: LAB.muted,
                      }}
                    >
                      （{tier.alias}）
                    </span>
                  )}
                </div>

                {/* Added rule + KaTeX */}
                {lit ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'nowrap' }}>
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 23,
                        fontWeight: 700,
                        color: isCurrent ? LAB.accent : LAB.gold,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tier.axiomLabel}
                    </span>
                    <Tex
                      math={tier.axiomTex}
                      size={27}
                      color={isCurrent ? LAB.ink : LAB.muted}
                    />
                  </div>
                ) : (
                  <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.soft }}>
                    待解锁规矩…
                  </div>
                )}
              </div>

              {/* Right column: Concrete intuition / set example */}
              <div
                style={{
                  width: 268,
                  flexShrink: 0,
                  borderLeft: lit ? `1px solid ${LAB.rule}` : 'none',
                  paddingLeft: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  gap: 6,
                  opacity: exVisible ? exT : lit && !tier.exampleRevealF ? revT : 0,
                  transform: `translateX(${lerp(12, 0, exVisible ? exT : revT).toFixed(1)}px)`,
                }}
              >
                {tier.exampleTex && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Tex
                      math={tier.exampleTex}
                      size={30}
                      color={
                        tier.exampleStatus === 'pass'
                          ? LAB.gold
                          : tier.exampleStatus === 'stuck'
                          ? LAB.accent
                          : LAB.ink
                      }
                    />
                    {tier.exampleStatus === 'pass' && tier.exampleRevealF !== undefined && (
                      <HandCheck
                        size={28}
                        frame={frame}
                        startF={tier.exampleRevealF + 14}
                        durF={10}
                        color={LAB.gold}
                      />
                    )}
                  </div>
                )}
                {tier.exampleNote && (
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 22,
                      fontWeight: tier.exampleStatus === 'stuck' || tier.exampleStatus === 'pass' ? 600 : 500,
                      color:
                        tier.exampleStatus === 'pass'
                          ? LAB.gold
                          : tier.exampleStatus === 'stuck'
                          ? LAB.accent
                          : LAB.muted,
                      lineHeight: 1.35,
                    }}
                  >
                    {tier.exampleNote}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Clean dual-column Ring vs Field comparison on Warm Paper (Scene 03).
 */
export const RingFieldCompare: React.FC<{
  frame: number;
  ringRevealF: number;
  ringExampleF: number;
  fieldRevealF: number;
  fieldExampleF: number;
  ovalZeroF: number;
  style?: React.CSSProperties;
}> = ({
  frame,
  ringRevealF,
  ringExampleF,
  fieldRevealF,
  fieldExampleF,
  ovalZeroF,
  style,
}) => {
  const ringT = easeOutQuart(prog(frame, ringRevealF, 18));
  const ringExT = easeOutCubic(prog(frame, ringExampleF, 16));
  const fieldT = easeOutQuart(prog(frame, fieldRevealF, 18));
  const fieldExT = easeOutCubic(prog(frame, fieldExampleF, 16));

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 28,
        width: '100%',
        ...style,
      }}
    >
      {/* Left column: Ring */}
      <div
        style={{
          borderTop: `3px solid ${PAPER.ink}`,
          borderBottom: `1px solid ${PAPER.ruleStrong}`,
          backgroundColor: 'rgba(251, 249, 244, 0.72)',
          padding: '26px 26px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          opacity: ringT,
          transform: `translateY(${lerp(20, 0, ringT).toFixed(1)}px)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 46, fontWeight: 700, color: PAPER.ink }}>
            环
          </span>
          <Tex math="\langle R,\ +,\ \cdot \rangle" size={28} color={PAPER.muted} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ paddingBottom: 14, borderBottom: `1px solid ${PAPER.rule}` }}>
            <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
              加法 <Tex math="\langle R, + \rangle" size={24} color={PAPER.ink} />
            </div>
            <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.ink }}>
              阿贝尔群
            </div>
          </div>

          <div style={{ paddingBottom: 14, borderBottom: `1px solid ${PAPER.rule}` }}>
            <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
              乘法 <Tex math="\langle R, \cdot \rangle" size={24} color={PAPER.ink} />
            </div>
            <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.ink }}>
              半群
            </div>
            <div style={{ marginTop: 4, fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
              只需封闭 + 结合律
            </div>
          </div>

          <div style={{ paddingBottom: 14, borderBottom: `1px solid ${PAPER.rule}` }}>
            <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
              双运算桥梁
            </div>
            <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: PAPER.ink }}>
              乘法对加法分配律
            </div>
          </div>
        </div>

        {/* Representative set */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 6,
            opacity: ringExT,
            transform: `translateY(${lerp(12, 0, ringExT).toFixed(1)}px)`,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: PAPER.soft, marginBottom: 6 }}>
            日常数集代表
          </div>
          <Tex math="\langle \mathbb{Z},\ +,\ \cdot \rangle" size={32} color={PAPER.ink} />
          <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted, lineHeight: 1.4 }}>
            整数集：乘法无分数倒数
          </div>
        </div>
      </div>

      {/* Right column: Field */}
      <div
        style={{
          borderTop: `3px solid ${PAPER.accent}`,
          borderBottom: `1px solid ${PAPER.ruleStrong}`,
          backgroundColor: 'rgba(217, 68, 41, 0.045)',
          padding: '26px 26px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          opacity: fieldT,
          transform: `translateY(${lerp(20, 0, fieldT).toFixed(1)}px)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 46, fontWeight: 700, color: PAPER.accent }}>
            域
          </span>
          <Tex math="\langle F,\ +,\ \cdot \rangle" size={28} color={PAPER.accent} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ paddingBottom: 14, borderBottom: `1px solid ${PAPER.rule}` }}>
            <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
              加法 <Tex math="\langle F, + \rangle" size={24} color={PAPER.ink} />
            </div>
            <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.ink }}>
              阿贝尔群
            </div>
          </div>

          <div style={{ paddingBottom: 14, borderBottom: `1px solid ${PAPER.rule}`, position: 'relative' }}>
            <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>乘法</span>
              <span style={{ position: 'relative', display: 'inline-block', padding: '0 6px' }}>
                <Tex math="\langle F \setminus \{0\},\ \cdot \rangle" size={24} color={PAPER.accent} />
                {frame >= ovalZeroF && (
                  <HandOval
                    width={142}
                    height={44}
                    frame={frame}
                    startF={ovalZeroF}
                    durF={18}
                    color={PAPER.accent}
                    strokeWidth={3.6}
                    style={{ position: 'absolute', left: -2, top: -8 }}
                  />
                )}
              </span>
            </div>
            <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
              去 0 后也是阿贝尔群
            </div>
            <div style={{ marginTop: 4, fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
              非零元全有倒数 + 可交换
            </div>
          </div>

          <div style={{ paddingBottom: 14, borderBottom: `1px solid ${PAPER.rule}` }}>
            <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
              双运算桥梁
            </div>
            <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: PAPER.ink }}>
              乘法对加法分配律
            </div>
          </div>
        </div>

        {/* Representative set */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 6,
            opacity: fieldExT,
            transform: `translateY(${lerp(12, 0, fieldExT).toFixed(1)}px)`,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: PAPER.soft, marginBottom: 6 }}>
            日常数集代表
          </div>
          <Tex math="\mathbb{Q},\quad \mathbb{R}" size={34} color={PAPER.accent} />
          <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted, lineHeight: 1.4 }}>
            有理数、实数（加减乘除全通）
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Clean blackboard proof step container (supports Lab & Paper surfaces).
 * Visual anchor #2 of EP10 (5-step group proof template).
 */
export const ProofStepBlock: React.FC<{
  surface: SurfaceName;
  frame: number;
  enterF: number;
  stepNum: string;
  title: string;
  warningTag?: string;
  checkF?: number;
  highlightTrap?: boolean;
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
  highlightTrap = false,
  children,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;

  const t = easeOutQuart(prog(frame, enterF, 18));
  if (t <= 0.01) return null;

  const borderLeftColor = highlightTrap ? accent : rule;
  const bg = highlightTrap
    ? isPaper
      ? 'rgba(217, 68, 41, 0.055)'
      : 'rgba(229, 75, 48, 0.09)'
    : isPaper
    ? 'rgba(251, 249, 244, 0.65)'
    : 'rgba(243, 239, 231, 0.035)';

  return (
    <div
      style={{
        width: '100%',
        boxSizing: 'border-box',
        borderLeft: `4px solid ${borderLeftColor}`,
        borderTop: `1px solid ${highlightTrap ? accent : isPaper ? PAPER.rule : LAB.rule}`,
        borderRight: `1px solid ${isPaper ? PAPER.rule : LAB.rule}`,
        borderBottom: `1px solid ${isPaper ? PAPER.rule : LAB.rule}`,
        borderRadius: '0 10px 10px 0',
        backgroundColor: bg,
        padding: '18px 24px 20px',
        opacity: t,
        transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 700,
              color: accent,
            }}
          >
            {stepNum}
          </span>
          <span
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 34,
              fontWeight: 700,
              color: ink,
            }}
          >
            {title}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {warningTag && (
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 22,
                fontWeight: 700,
                color: accent,
              }}
            >
              {warningTag}
            </span>
          )}
          {checkF !== undefined && frame >= checkF && (
            <HandCheck size={32} frame={frame} startF={checkF} durF={10} color={accent} />
          )}
        </div>
      </div>

      <div style={{ marginTop: 14 }}>{children}</div>
    </div>
  );
};
