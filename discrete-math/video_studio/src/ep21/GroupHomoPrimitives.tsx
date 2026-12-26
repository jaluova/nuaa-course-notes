import React from 'react';
import { FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCheck, HandCross } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. STEP PROOF CARD — Minimalist Editorial Container (Paper / Lab)
 * ============================================================================ */
export const StepProofCard: React.FC<{
  surface: SurfaceName;
  frame: number;
  enterF: number;
  stepNum: string;
  title: string;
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
  highlight = false,
  checkF,
  crossF,
  children,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.rule : LAB.rule;

  const t = easeOutQuart(prog(frame, enterF, 16));
  if (t <= 0.01) return null;

  const bg = highlight
    ? isPaper
      ? 'rgba(217, 68, 41, 0.065)'
      : 'rgba(229, 75, 48, 0.12)'
    : isPaper
    ? 'rgba(251, 249, 244, 0.78)'
    : 'rgba(21, 23, 30, 0.84)';

  return (
    <div
      style={{
        position: 'relative',
        padding: '18px 24px 20px',
        borderRadius: 12,
        backgroundColor: bg,
        border: `1px solid ${highlight ? accent : rule}`,
        borderLeft: highlight ? `5px solid ${accent}` : `3px solid ${isPaper ? PAPER.ruleStrong : LAB.ruleStrong}`,
        opacity: t,
        transform: `translateY(${lerp(16, 0, t).toFixed(1)}px)`,
        ...style,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 26,
              fontWeight: 700,
              color: highlight ? accent : ink,
            }}
          >
            {stepNum}
          </span>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 26,
              fontWeight: 700,
              color: highlight ? accent : muted,
            }}
          >
            {title}
          </span>
        </div>

        {checkF !== undefined && frame >= checkF && (
          <HandCheck size={34} frame={frame} startF={checkF} durF={12} color={accent} strokeWidth={4.6} />
        )}
        {crossF !== undefined && frame >= crossF && (
          <HandCross size={32} frame={frame} startF={crossF} durF={12} color={accent} strokeWidth={4.6} />
        )}
      </div>

      {children}
    </div>
  );
};

/* ============================================================================
 * 2. CAYLEY TABLE 4x4 FOR <Z_10^*, *_10> = {1, 3, 7, 9} ON OBSIDIAN LAB
 * ============================================================================ */
const Z10_ELEMS = [1, 3, 7, 9] as const;

export const CayleyTable4: React.FC<{
  frame: number;
  enterF: number;
  highlightIdentityF: number;
  highlightInvF: number;
}> = ({ frame, enterF, highlightIdentityF, highlightInvF }) => {
  const baseT = easeOutQuart(prog(frame, enterF, 18));
  if (baseT <= 0.01) return null;

  const idOn = frame >= highlightIdentityF;
  const invOn = frame >= highlightInvF;

  return (
    <div
      style={{
        width: '100%',
        opacity: baseT,
        transform: `translateY(${lerp(18, 0, baseT).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '112px repeat(4, 1fr)',
          gap: 8,
          padding: 14,
          borderRadius: 14,
          backgroundColor: 'rgba(21, 23, 30, 0.88)',
          border: `1px solid ${LAB.ruleStrong}`,
        }}
      >
        {/* Top-left operator cell */}
        <div
          style={{
            height: 76,
            borderRadius: 10,
            backgroundColor: 'rgba(243, 239, 231, 0.05)',
            border: `1px solid ${LAB.rule}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Tex math="\otimes_{10}" size={34} color={LAB.gold} />
        </div>

        {/* Column headers */}
        {Z10_ELEMS.map((col) => {
          const isIdCol = idOn && col === 1;
          return (
            <div
              key={`ch-${col}`}
              style={{
                height: 76,
                borderRadius: 10,
                backgroundColor: isIdCol ? 'rgba(215, 179, 108, 0.16)' : 'rgba(243, 239, 231, 0.06)',
                border: isIdCol ? `1.5px solid ${LAB.gold}` : `1px solid ${LAB.rule}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Tex math={String(col)} size={36} color={isIdCol ? LAB.gold : LAB.ink} />
            </div>
          );
        })}

        {/* Rows */}
        {Z10_ELEMS.map((row, ri) => {
          const isIdRow = idOn && row === 1;
          return (
            <React.Fragment key={`row-${row}`}>
              {/* Row header */}
              <div
                style={{
                  height: 76,
                  borderRadius: 10,
                  backgroundColor: isIdRow ? 'rgba(215, 179, 108, 0.16)' : 'rgba(243, 239, 231, 0.06)',
                  border: isIdRow ? `1.5px solid ${LAB.gold}` : `1px solid ${LAB.rule}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Tex math={String(row)} size={36} color={isIdRow ? LAB.gold : LAB.ink} />
              </div>

              {/* Cells */}
              {Z10_ELEMS.map((col, ci) => {
                const val = (row * col) % 10;
                const cellStart = enterF + 8 + (ri * 4 + ci) * 3;
                const cellT = easeOutCubic(prog(frame, cellStart, 10));
                const isInvOne = invOn && val === 1 && row !== 1;
                const isIdOne = idOn && row === 1 && col === 1;
                const pop = isInvOne
                  ? anticipatePop(frame, highlightInvF + (row === 3 ? 0 : row === 7 ? 8 : 16), 14, {
                      alreadyVisible: true,
                      dipScale: 0.94,
                      overshootScale: 1.08,
                      crouchY: 2,
                    })
                  : { scale: 1, y: 0 };

                const bg = isInvOne
                  ? 'rgba(229, 75, 48, 0.22)'
                  : isIdOne
                  ? 'rgba(215, 179, 108, 0.18)'
                  : isIdRow || (idOn && col === 1)
                  ? 'rgba(215, 179, 108, 0.06)'
                  : 'rgba(243, 239, 231, 0.025)';

                const border = isInvOne
                  ? `2px solid ${LAB.accent}`
                  : isIdOne
                  ? `1.5px solid ${LAB.gold}`
                  : `1px solid ${LAB.rule}`;

                const color = isInvOne ? LAB.accent : isIdOne ? LAB.gold : LAB.ink;

                return (
                  <div
                    key={`c-${row}-${col}`}
                    style={{
                      height: 76,
                      borderRadius: 10,
                      backgroundColor: bg,
                      border,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: cellT,
                      transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
                    }}
                  >
                    <Tex math={String(val)} size={38} color={color} />
                  </div>
                );
              })}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. ORDER HOP CHAIN — Visual Repeated Multiplication Until Returning to 1
 * ============================================================================ */
export const OrderHopChain: React.FC<{
  frame: number;
  enterF: number;
  elem: number;
  hops: number[];
  order: number;
  noteTex?: string;
  accent?: boolean;
}> = ({ frame, enterF, elem, hops, order, noteTex, accent = false }) => {
  const t = easeOutQuart(prog(frame, enterF, 16));
  if (t <= 0.01) return null;

  const borderCol = accent ? LAB.accent : LAB.ruleStrong;
  const bg = accent ? 'rgba(229, 75, 48, 0.12)' : 'rgba(21, 23, 30, 0.84)';

  return (
    <div
      style={{
        padding: '16px 22px',
        borderRadius: 12,
        backgroundColor: bg,
        border: `1.5px solid ${borderCol}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        opacity: t,
        transform: `translateY(${lerp(16, 0, t).toFixed(1)}px)`,
      }}
    >
      {/* Left: |a| = k */}
      <div
        style={{
          minWidth: 164,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Tex math={`|${elem}| = ${order}`} size={40} color={accent ? LAB.accent : LAB.gold} />
      </div>

      {/* Middle: Hop trail */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'nowrap' }}>
        {hops.map((val, idx) => {
          const hopT = easeOutCubic(prog(frame, enterF + 6 + idx * 8, 10));
          const isLast = idx === hops.length - 1;
          return (
            <React.Fragment key={`${elem}-${idx}`}>
              <div
                style={{
                  minWidth: 58,
                  height: 54,
                  padding: '0 12px',
                  borderRadius: 10,
                  backgroundColor: isLast
                    ? 'rgba(229, 75, 48, 0.22)'
                    : 'rgba(243, 239, 231, 0.07)',
                  border: isLast ? `2px solid ${LAB.accent}` : `1px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: hopT,
                  transform: `scale(${lerp(0.88, 1, hopT).toFixed(3)})`,
                }}
              >
                <Tex math={String(val)} size={32} color={isLast ? LAB.accent : LAB.ink} />
              </div>
              {!isLast && (
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    color: LAB.muted,
                    opacity: hopT,
                  }}
                >
                  →
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Right: compact step count / note */}
      <div style={{ textAlign: 'right', minWidth: 140 }}>
        {noteTex ? (
          <Tex math={noteTex} size={24} color={LAB.muted} />
        ) : (
          <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: accent ? LAB.accent : LAB.muted }}>
            {order} 步回 1
          </span>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. SOCKS & SHOES DIAGRAM — Intuition for (a * b)^(-1) = b^(-1) * a^(-1)
 * ============================================================================ */
export const SocksShoesVisual: React.FC<{
  frame: number;
  enterF: number;
}> = ({ frame, enterF }) => {
  const t1 = easeOutQuart(prog(frame, enterF, 16));
  const t2 = easeOutQuart(prog(frame, enterF + 92, 16));
  if (t1 <= 0.01) return null;

  const boxBase: React.CSSProperties = {
    padding: '10px 18px',
    borderRadius: 10,
    border: `1.5px solid ${PAPER.ruleStrong}`,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    fontFamily: FONT_SANS,
    fontSize: 25,
    fontWeight: 600,
    color: PAPER.ink,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Wear row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: t1,
          transform: `translateY(${lerp(12, 0, t1).toFixed(1)}px)`,
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted, width: 96 }}>
          早上穿
        </span>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={boxBase}>
            先穿袜 <Tex math="a" size={28} color={PAPER.ink} />
          </div>
          <span style={{ fontFamily: FONT_MONO, fontSize: 26, color: PAPER.muted }}>→</span>
          <div style={boxBase}>
            再穿鞋 <Tex math="b" size={28} color={PAPER.ink} />
          </div>
        </div>
        <Tex math="a * b" size={30} color={PAPER.ink} />
      </div>

      {/* Take off row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: t2,
          transform: `translateY(${lerp(12, 0, t2).toFixed(1)}px)`,
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent, width: 96 }}>
          晚上脱
        </span>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              ...boxBase,
              border: `1.8px solid ${PAPER.accent}`,
              backgroundColor: 'rgba(217, 68, 41, 0.09)',
              color: PAPER.accent,
            }}
          >
            先脱鞋 <Tex math="b^{-1}" size={28} color={PAPER.accent} />
          </div>
          <span style={{ fontFamily: FONT_MONO, fontSize: 26, color: PAPER.accent }}>→</span>
          <div
            style={{
              ...boxBase,
              border: `1.8px solid ${PAPER.accent}`,
              backgroundColor: 'rgba(217, 68, 41, 0.09)',
              color: PAPER.accent,
            }}
          >
            再脱袜 <Tex math="a^{-1}" size={28} color={PAPER.accent} />
          </div>
        </div>
        <Tex math="b^{-1} * a^{-1}" size={30} color={PAPER.accent} />
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. COMMUTATIVE PATH DIAGRAM — "先算再映 = 先映再算" on Obsidian Lab
 * ============================================================================ */
export const CommutativeSquare: React.FC<{
  frame: number;
  enterF: number;
}> = ({ frame, enterF }) => {
  const tTop = easeOutQuart(prog(frame, enterF, 18));
  const tBot = easeOutQuart(prog(frame, enterF + 64, 18));
  const tEq = easeOutCubic(prog(frame, enterF + 118, 14));
  if (tTop <= 0.01) return null;

  return (
    <div
      style={{
        width: '100%',
        padding: '22px 26px',
        borderRadius: 14,
        backgroundColor: 'rgba(21, 23, 30, 0.88)',
        border: `1px solid ${LAB.ruleStrong}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      {/* Top path: compute then map */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: tTop,
          transform: `translateY(${lerp(10, 0, tTop).toFixed(1)}px)`,
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.gold, width: 132 }}>
          先算再映
        </span>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <Tex math="(a, b)" size={30} color={LAB.muted} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: LAB.gold }}>
            <Tex math="*" size={26} color={LAB.gold} /> 算 →
          </span>
          <Tex math="a * b" size={32} color={LAB.ink} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: LAB.muted }}>
            <Tex math="f" size={26} color={LAB.muted} /> 映 →
          </span>
          <Tex math="f(a * b)" size={36} color={LAB.gold} />
        </div>
      </div>

      {/* Center equality connector */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          opacity: tEq,
        }}
      >
        <div style={{ flex: 1, height: 1, backgroundColor: LAB.rule }} />
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 25,
            fontWeight: 700,
            color: LAB.accent,
            padding: '4px 16px',
            borderRadius: 8,
            border: `1.5px solid ${LAB.accent}`,
            backgroundColor: 'rgba(229, 75, 48, 0.14)',
          }}
        >
          结果完全一样 (=)
        </span>
        <div style={{ flex: 1, height: 1, backgroundColor: LAB.rule }} />
      </div>

      {/* Bottom path: map then compute */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: tBot,
          transform: `translateY(${lerp(10, 0, tBot).toFixed(1)}px)`,
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.accent, width: 132 }}>
          先映再算
        </span>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <Tex math="(a, b)" size={30} color={LAB.muted} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: LAB.muted }}>
            <Tex math="f" size={26} color={LAB.muted} /> 映 →
          </span>
          <Tex math="(f(a), f(b))" size={30} color={LAB.ink} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: LAB.accent }}>
            <Tex math="\circ" size={26} color={LAB.accent} /> 算 →
          </span>
          <Tex math="f(a) \circ f(b)" size={36} color={LAB.accent} />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. ONTO COUNTEREXAMPLE DIAGRAM — Why Surjectivity Is Essential (Warm Paper)
 * ============================================================================ */
export const OntoCounterDiagram: React.FC<{
  frame: number;
  enterF: number;
}> = ({ frame, enterF }) => {
  const t = easeOutQuart(prog(frame, enterF, 18));
  const outT = easeOutCubic(prog(frame, enterF + 68, 16));
  if (t <= 0.01) return null;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        opacity: t,
        transform: `translateY(${lerp(14, 0, t).toFixed(1)}px)`,
      }}
    >
      <svg width={840} height={248} viewBox="0 0 840 248" style={{ overflow: 'visible' }}>
        <defs>
          <marker id="ep21-arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 9 5 L 0 9 z" fill={PAPER.ink} />
          </marker>
        </defs>

        {/* Set A ellipse */}
        <ellipse
          cx={170}
          cy={126}
          rx={118}
          ry={96}
          fill="rgba(255, 255, 255, 0.72)"
          stroke={PAPER.ink}
          strokeWidth={2.5}
        />
        <text x={170} y={22} textAnchor="middle" fontFamily={FONT_SERIF} fontSize={28} fontWeight={700} fill={PAPER.ink}>
          A
        </text>
        <circle cx={162} cy={92} r={6} fill={PAPER.ink} />
        <text x={182} y={99} fontFamily={FONT_SERIF} fontSize={26} fontWeight={700} fill={PAPER.ink}>
          e<tspan dy={6} fontSize={18}>A</tspan>
        </text>
        <circle cx={162} cy={156} r={6} fill={PAPER.muted} />
        <text x={182} y={163} fontFamily={FONT_SERIF} fontSize={26} fontWeight={600} fill={PAPER.muted}>
          a
        </text>

        {/* Set B large ellipse */}
        <ellipse
          cx={620}
          cy={126}
          rx={186}
          ry={106}
          fill="rgba(255, 255, 255, 0.72)"
          stroke={PAPER.ink}
          strokeWidth={2.5}
        />
        <text x={620} y={16} textAnchor="middle" fontFamily={FONT_SERIF} fontSize={28} fontWeight={700} fill={PAPER.ink}>
          B（若不满射）
        </text>

        {/* Image f(A) inner ellipse */}
        <ellipse
          cx={545}
          cy={122}
          rx={96}
          ry={74}
          fill="rgba(23, 23, 23, 0.06)"
          stroke={PAPER.muted}
          strokeWidth={2}
          strokeDasharray="6 5"
        />
        <text x={545} y={76} textAnchor="middle" fontFamily={FONT_SANS} fontSize={21} fontWeight={600} fill={PAPER.muted}>
          像集 f(A)
        </text>

        {/* f(e_A) inside f(A) */}
        <circle cx={506} cy={112} r={6} fill={PAPER.ink} />
        <text x={522} y={119} fontFamily={FONT_SERIF} fontSize={24} fontWeight={700} fill={PAPER.ink}>
          f(e<tspan dy={5} fontSize={16}>A</tspan><tspan dy={-5}>)</tspan>
        </text>
        <circle cx={512} cy={156} r={6} fill={PAPER.muted} />
        <text x={528} y={163} fontFamily={FONT_SERIF} fontSize={24} fontWeight={600} fill={PAPER.muted}>
          f(a)
        </text>

        {/* Arrows from A to f(A) */}
        <path
          d="M 248 94 Q 375 68 498 108"
          fill="none"
          stroke={PAPER.ink}
          strokeWidth={2.4}
          markerEnd="url(#ep21-arr-dark)"
        />
        <text x={368} y={72} textAnchor="middle" fontFamily={FONT_SERIF} fontSize={26} fontWeight={700} fill={PAPER.ink}>
          f
        </text>
        <path
          d="M 248 156 Q 375 168 498 156"
          fill="none"
          stroke={PAPER.muted}
          strokeWidth={2.2}
          markerEnd="url(#ep21-arr-dark)"
        />

        {/* Outsider b_0 in B \ f(A) */}
        <g opacity={clamp01(outT)}>
          <circle
            cx={718}
            cy={138}
            r={34}
            fill="rgba(217, 68, 41, 0.14)"
            stroke={PAPER.accent}
            strokeWidth={3}
          />
          <circle cx={718} cy={138} r={6} fill={PAPER.accent} />
          <text x={718} y={198} textAnchor="middle" fontFamily={FONT_SANS} fontSize={22} fontWeight={700} fill={PAPER.accent}>
            局外人 b₀
          </text>
          <text x={718} y={92} textAnchor="middle" fontFamily={FONT_SANS} fontSize={21} fontWeight={700} fill={PAPER.accent}>
            无原像 ?
          </text>
        </g>
      </svg>
    </div>
  );
};
