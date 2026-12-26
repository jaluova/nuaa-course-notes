import React from 'react';
import { FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
import { clamp01, easeInOutCubic, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCheck, HandCross, HandOval } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. S01 HOOK TRIPTYCH — 3 Special Graphs at a Glance (Euler / Hamilton / Planar)
 * ============================================================================ */

export const ThreeGraphsTriptych: React.FC<{
  frame: number;
  eulerF: number;
  hamiltonF: number;
  planarF: number;
}> = ({ frame, eulerF, hamiltonF, planarF }) => {
  const t1 = easeOutQuart(prog(frame, eulerF, 18));
  const t2 = easeOutQuart(prog(frame, hamiltonF, 18));
  const t3 = easeOutQuart(prog(frame, planarF, 18));

  // Euler mini-graph: 4-vertex diamond (all deg=2, continuous 1-stroke path)
  const eulerDraw = easeOutCubic(prog(frame, eulerF + 14, 34));
  const eulerPathLen = 4 * Math.hypot(62, 56);

  // Hamilton mini-graph: pentagon + 1 chord, outer 5 nodes light up in sequence
  const hNodes = [
    { x: 112, y: 26 },
    { x: 184, y: 78 },
    { x: 156, y: 162 },
    { x: 68, y: 162 },
    { x: 40, y: 78 },
  ];
  const hCycleLen = 5 * 88;
  const hTrace = easeOutCubic(prog(frame, hamiltonF + 16, 36));

  // Planar mini-graph: square + 1 diagonal (zero crossings)
  const pDraw = easeOutCubic(prog(frame, planarF + 14, 28));

  const cardBase: React.CSSProperties = {
    flex: 1,
    padding: '26px 18px 24px',
    borderRadius: 14,
    backgroundColor: PAPER.card,
    border: `1.5px solid ${PAPER.ruleStrong}`,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 420,
    boxSizing: 'border-box',
  };

  return (
    <div style={{ display: 'flex', gap: 22, alignItems: 'stretch' }}>
      {/* Card 1: Euler */}
      <div
        style={{
          ...cardBase,
          borderColor: t1 > 0.5 ? 'rgba(217, 68, 41, 0.42)' : PAPER.ruleStrong,
          opacity: t1,
          transform: `translateY(${lerp(22, 0, t1).toFixed(1)}px)`,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700, color: PAPER.accent }}>
            01 · 看边
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
            欧拉图
          </div>
        </div>

        <svg width={224} height={192} viewBox="0 0 224 192" style={{ overflow: 'visible' }}>
          {/* Base diamond */}
          <polygon
            points="112,24 184,96 112,168 40,96"
            fill="none"
            stroke="rgba(23,23,23,0.20)"
            strokeWidth={3.5}
          />
          {/* Continuous 1-stroke vermilion trail */}
          <path
            d="M 112 24 L 184 96 L 112 168 L 40 96 Z"
            fill="none"
            stroke={PAPER.accent}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={eulerPathLen + 60}
            strokeDashoffset={(eulerPathLen + 60) * (1 - eulerDraw)}
          />
          {[
            [112, 24],
            [184, 96],
            [112, 168],
            [40, 96],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={12}
              fill={PAPER.card}
              stroke={PAPER.ink}
              strokeWidth={3}
            />
          ))}
        </svg>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.ink }}>
            一笔画走遍每条边
          </div>
          <div style={{ marginTop: 8 }}>
            <Tex math="0\text{ 或 }2\text{ 个奇点}" size={24} color={PAPER.accent} />
          </div>
        </div>
      </div>

      {/* Card 2: Hamilton */}
      <div
        style={{
          ...cardBase,
          borderColor: t2 > 0.5 ? 'rgba(217, 68, 41, 0.42)' : PAPER.ruleStrong,
          opacity: t2,
          transform: `translateY(${lerp(22, 0, t2).toFixed(1)}px)`,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700, color: PAPER.accent }}>
            02 · 看点
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
            哈密顿图
          </div>
        </div>

        <svg width={224} height={192} viewBox="0 0 224 192" style={{ overflow: 'visible' }}>
          {/* Unused chord to show edges can be skipped */}
          <line
            x1={hNodes[1].x}
            y1={hNodes[1].y}
            x2={hNodes[4].x}
            y2={hNodes[4].y}
            stroke="rgba(23,23,23,0.18)"
            strokeWidth={2.8}
            strokeDasharray="6 6"
          />
          <polygon
            points={hNodes.map((n) => `${n.x},${n.y}`).join(' ')}
            fill="none"
            stroke="rgba(23,23,23,0.22)"
            strokeWidth={3}
          />
          <path
            d={`M ${hNodes[0].x} ${hNodes[0].y} L ${hNodes[1].x} ${hNodes[1].y} L ${hNodes[2].x} ${hNodes[2].y} L ${hNodes[3].x} ${hNodes[3].y} L ${hNodes[4].x} ${hNodes[4].y} Z`}
            fill="none"
            stroke={PAPER.accent}
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={hCycleLen + 40}
            strokeDashoffset={(hCycleLen + 40) * (1 - hTrace)}
          />
          {hNodes.map((n, idx) => {
            const lit = hTrace >= idx / 5;
            return (
              <circle
                key={idx}
                cx={n.x}
                cy={n.y}
                r={13}
                fill={lit ? PAPER.accent : PAPER.card}
                stroke={lit ? PAPER.accent : PAPER.ink}
                strokeWidth={3}
              />
            );
          })}
        </svg>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.ink }}>
            逛遍每个点不回头
          </div>
          <div style={{ marginTop: 8 }}>
            <Tex math="p(G-V_1) \le k" size={24} color={PAPER.accent} />
          </div>
        </div>
      </div>

      {/* Card 3: Planar */}
      <div
        style={{
          ...cardBase,
          borderColor: t3 > 0.5 ? 'rgba(217, 68, 41, 0.42)' : PAPER.ruleStrong,
          opacity: t3,
          transform: `translateY(${lerp(22, 0, t3).toFixed(1)}px)`,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700, color: PAPER.accent }}>
            03 · 看交叉
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
            平面图
          </div>
        </div>

        <svg width={224} height={192} viewBox="0 0 224 192" style={{ overflow: 'visible' }}>
          {/* Shaded 2 inner faces */}
          <polygon
            points="44,34 180,34 44,158"
            fill="rgba(217, 68, 41, 0.08)"
            opacity={pDraw}
          />
          <polygon
            points="180,34 180,158 44,158"
            fill="rgba(23, 23, 23, 0.05)"
            opacity={pDraw}
          />
          <rect
            x={44}
            y={34}
            width={136}
            height={124}
            fill="none"
            stroke={PAPER.ink}
            strokeWidth={3.6}
          />
          <line
            x1={180}
            y1={34}
            x2={44}
            y2={158}
            stroke={PAPER.accent}
            strokeWidth={4}
            strokeDasharray={190}
            strokeDashoffset={190 * (1 - pDraw)}
          />
          {[
            [44, 34],
            [180, 34],
            [180, 158],
            [44, 158],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={12}
              fill={PAPER.card}
              stroke={PAPER.ink}
              strokeWidth={3}
            />
          ))}
        </svg>

        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.ink }}>
            画在纸上边不打架
          </div>
          <div style={{ marginTop: 8 }}>
            <Tex math="n - m + r = 2" size={24} color={PAPER.accent} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. S02 SEVEN BRIDGES COMPARISON (Obsidian Lab)
 *    Left: Original 7-bridge graph (deg 3,3,3,5 -> 4 odd -> NO)
 *    Right: +1 edge(A,D) (deg 4,4,3,5 -> 2 odd B,C -> Semi-Eulerian ✓)
 * ============================================================================ */

export const SevenBridgesCompare: React.FC<{
  frame: number;
  leftEnterF: number;
  oddRingF: number;
  rightEnterF: number;
  degFlipF: number;
  verdictRightF: number;
}> = ({ frame, leftEnterF, oddRingF, rightEnterF, degFlipF, verdictRightF }) => {
  const leftIn = easeOutQuart(prog(frame, leftEnterF, 18));
  const ringT = easeOutCubic(prog(frame, oddRingF, 18));
  const rightIn = easeOutQuart(prog(frame, rightEnterF, 18));
  const extraEdgeT = easeOutCubic(prog(frame, rightEnterF + 14, 24));
  const flipT = easeOutCubic(prog(frame, degFlipF, 16));

  // Shared 4-node geometry in a 390x340 coordinate box (generous padding for labels & rings)
  const nodes = {
    A: { x: 122, y: 58 },
    B: { x: 122, y: 174 },
    C: { x: 122, y: 290 },
    D: { x: 300, y: 174 },
  };

  const renderBridgeGraph = (isModified: boolean) => {
    const showExtra = isModified && extraEdgeT > 0.01;
    const degs: Record<'A' | 'B' | 'C' | 'D', number> = isModified && flipT > 0.35
      ? { A: 4, B: 5, C: 3, D: 4 }
      : { A: 3, B: 5, C: 3, D: 3 };

    const isOddNode = (k: 'A' | 'B' | 'C' | 'D') => degs[k] % 2 === 1;

    return (
      <div style={{ position: 'relative', width: 390, height: 346, margin: '0 auto' }}>
        <svg width={390} height={346} viewBox="0 0 390 346" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {/* 2 parallel bridges A-B */}
          <path d="M 122 58 Q 74 116 122 174" fill="none" stroke="rgba(243,239,231,0.52)" strokeWidth={3.4} />
          <path d="M 122 58 Q 170 116 122 174" fill="none" stroke="rgba(243,239,231,0.52)" strokeWidth={3.4} />
          {/* 2 parallel bridges C-B */}
          <path d="M 122 174 Q 74 232 122 290" fill="none" stroke="rgba(243,239,231,0.52)" strokeWidth={3.4} />
          <path d="M 122 174 Q 170 232 122 290" fill="none" stroke="rgba(243,239,231,0.52)" strokeWidth={3.4} />
          {/* 3 bridges to D */}
          <path d="M 122 58 Q 224 82 300 174" fill="none" stroke="rgba(243,239,231,0.52)" strokeWidth={3.4} />
          <line x1={122} y1={174} x2={300} y2={174} stroke="rgba(243,239,231,0.52)" strokeWidth={3.4} />
          <path d="M 122 290 Q 224 266 300 174" fill="none" stroke="rgba(243,239,231,0.52)" strokeWidth={3.4} />

          {/* +1 new bridge (A, D) in vermilion */}
          {showExtra && (
            <path
              d="M 122 58 Q 258 40 300 174"
              fill="none"
              stroke={LAB.accent}
              strokeWidth={5.2}
              strokeLinecap="round"
              strokeDasharray={260}
              strokeDashoffset={260 * (1 - extraEdgeT)}
            />
          )}

          {/* Odd-degree vermilion outer rings */}
          {(['A', 'B', 'C', 'D'] as const).map((k) => {
            const p = nodes[k];
            const odd = isOddNode(k);
            const showRing = isModified ? odd && flipT > 0.2 : odd && ringT > 0.05;
            const rOp = isModified ? clamp01((flipT - 0.1) * 1.4) : ringT;
            if (!showRing) return null;
            return (
              <circle
                key={`ring-${k}`}
                cx={p.x}
                cy={p.y}
                r={36}
                fill="none"
                stroke={LAB.accent}
                strokeWidth={3.5}
                strokeDasharray="7 5"
                opacity={rOp}
              />
            );
          })}
        </svg>

        {/* "+1 边" floating label on right graph */}
        {showExtra && (
          <div
            style={{
              position: 'absolute',
              left: 248,
              top: 34,
              padding: '3px 10px',
              borderRadius: 7,
              backgroundColor: 'rgba(229, 75, 48, 0.20)',
              border: `1.5px solid ${LAB.accent}`,
              fontFamily: FONT_SANS,
              fontSize: 21,
              fontWeight: 700,
              color: LAB.accent,
              opacity: extraEdgeT,
            }}
          >
            +1 条边
          </div>
        )}

        {/* Solid-filled vertex medallions showing degree prominently */}
        {(['A', 'B', 'C', 'D'] as const).map((k) => {
          const p = nodes[k];
          const odd = isOddNode(k);
          const highlightOdd = isModified ? odd : odd && ringT > 0.1;
          const isEvenFlipped = isModified && !odd && flipT > 0.35;

          const bg = highlightOdd
            ? '#2E1410'
            : isEvenFlipped
            ? '#1E1B13'
            : '#181B24';
          const border = highlightOdd
            ? `3px solid ${LAB.accent}`
            : isEvenFlipped
            ? `2.8px solid ${LAB.gold}`
            : `2px solid rgba(243,239,231,0.52)`;
          const numColor = highlightOdd ? LAB.accent : isEvenFlipped ? LAB.gold : LAB.ink;

          const labelOffset =
            k === 'A'
              ? { dx: -62, dy: -14 }
              : k === 'B'
              ? { dx: -64, dy: -14 }
              : k === 'C'
              ? { dx: -62, dy: -14 }
              : { dx: 45, dy: -14 };

          return (
            <React.Fragment key={k}>
              <div
                style={{
                  position: 'absolute',
                  left: p.x - 26,
                  top: p.y - 26,
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  backgroundColor: bg,
                  border,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxSizing: 'border-box',
                  zIndex: 4,
                }}
              >
                <Tex math={String(degs[k])} size={30} color={numColor} />
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: p.x + labelOffset.dx,
                  top: p.y + labelOffset.dy,
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 600,
                  color: isEvenFlipped ? LAB.gold : LAB.muted,
                  whiteSpace: 'nowrap',
                  zIndex: 4,
                }}
              >
                {k}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', gap: 26, alignItems: 'stretch' }}>
      {/* Left Panel: Original 7-Bridge Graph */}
      <div
        style={{
          flex: 1,
          padding: '24px 20px 22px',
          borderRadius: 14,
          backgroundColor: 'rgba(243, 239, 231, 0.035)',
          border: `1.5px solid ${ringT > 0.4 ? 'rgba(229, 75, 48, 0.55)' : LAB.ruleStrong}`,
          opacity: leftIn,
          transform: `translateY(${lerp(20, 0, leftIn).toFixed(1)}px)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.ink }}>
            七桥简化图
          </span>
          <Tex math="3,3,3,5" size={26} color={LAB.accent} />
        </div>

        <div style={{ marginTop: 10 }}>{renderBridgeGraph(false)}</div>

        <div
          style={{
            marginTop: 12,
            paddingTop: 14,
            borderTop: `1px solid ${LAB.rule}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.accent }}>
              4 个奇度点
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted, marginTop: 2 }}>
              非 0 非 2 · 不能一笔画
            </div>
          </div>
          <HandCross size={42} frame={frame} startF={oddRingF + 26} durF={12} color={LAB.accent} strokeWidth={5.2} />
        </div>
      </div>

      {/* Right Panel: Modified (+1 edge) */}
      <div
        style={{
          flex: 1,
          padding: '24px 20px 22px',
          borderRadius: 14,
          backgroundColor: 'rgba(243, 239, 231, 0.035)',
          border: `1.5px solid ${frame >= verdictRightF ? 'rgba(215, 179, 108, 0.65)' : LAB.ruleStrong}`,
          opacity: rightIn,
          transform: `translateY(${lerp(20, 0, rightIn).toFixed(1)}px)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.ink }}>
            加 1 条边改造
          </span>
          <Tex
            math={flipT > 0.35 ? '4,4,3,5' : '3,3,3,5'}
            size={26}
            color={flipT > 0.35 ? LAB.gold : LAB.muted}
          />
        </div>

        <div style={{ marginTop: 10 }}>{renderBridgeGraph(true)}</div>

        <div
          style={{
            marginTop: 12,
            paddingTop: 14,
            borderTop: `1px solid ${LAB.rule}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: LAB.gold }}>
              恰 2 个奇度点（B, C）
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted, marginTop: 2 }}>
              半欧拉图 · B 进 C 出
            </div>
          </div>
          <HandCheck size={44} frame={frame} startF={verdictRightF} durF={12} color={LAB.gold} strokeWidth={5.2} />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. S03 BOW-TIE GRAPH DELETION SPLIT (Warm Paper)
 *    5 vertices: {v1,v2,c} & {c,v3,v4}; delete c -> splits into 2 blocks (2 > 1)
 * ============================================================================ */

export const BowTieSplitDiagram: React.FC<{
  frame: number;
  enterF: number;
  deleteF: number;
  splitF: number;
}> = ({ frame, enterF, deleteF, splitF }) => {
  const inT = easeOutQuart(prog(frame, enterF, 18));
  const delT = easeOutCubic(prog(frame, deleteF, 16));
  const splitT = easeInOutCubic(prog(frame, splitF, 24));

  const dx = lerp(0, 34, splitT);
  const W = 880;
  const H = 290;
  const cx = 440;
  const cy = 148;

  const leftNodes = [
    { id: 'v_1', x: 240 - dx, y: 68 },
    { id: 'v_2', x: 240 - dx, y: 228 },
  ];
  const rightNodes = [
    { id: 'v_3', x: 640 + dx, y: 68 },
    { id: 'v_4', x: 640 + dx, y: 228 },
  ];

  const cutEdgeOp = lerp(0.75, 0.14, clamp01(delT * 0.6 + splitT * 0.7));

  return (
    <div
      style={{
        position: 'relative',
        width: W,
        height: H,
        margin: '0 auto',
        opacity: inT,
        transform: `translateY(${lerp(18, 0, inT).toFixed(1)}px)`,
      }}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {/* Left & Right Split Component Boxes */}
        {splitT > 0.08 && (
          <>
            <rect
              x={152 - dx}
              y={22}
              width={176}
              height={252}
              rx={16}
              fill="rgba(217, 68, 41, 0.06)"
              stroke={PAPER.accent}
              strokeWidth={2.4}
              strokeDasharray="9 7"
              opacity={splitT}
            />
            <rect
              x={552 + dx}
              y={22}
              width={176}
              height={252}
              rx={16}
              fill="rgba(217, 68, 41, 0.06)"
              stroke={PAPER.accent}
              strokeWidth={2.4}
              strokeDasharray="9 7"
              opacity={splitT}
            />
          </>
        )}

        {/* Incident edges to deleted center c */}
        {[...leftNodes, ...rightNodes].map((n) => (
          <line
            key={`c-${n.id}`}
            x1={cx}
            y1={cy}
            x2={n.x}
            y2={n.y}
            stroke={delT > 0.2 ? PAPER.accent : PAPER.ink}
            strokeWidth={3}
            strokeDasharray={delT > 0.2 ? '8 8' : undefined}
            opacity={cutEdgeOp}
          />
        ))}

        {/* Remaining surviving edges of the 2 blocks */}
        <line
          x1={leftNodes[0].x}
          y1={leftNodes[0].y}
          x2={leftNodes[1].x}
          y2={leftNodes[1].y}
          stroke={PAPER.ink}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
        <line
          x1={rightNodes[0].x}
          y1={rightNodes[0].y}
          x2={rightNodes[1].x}
          y2={rightNodes[1].y}
          stroke={PAPER.ink}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
      </svg>

      {/* Block badges */}
      {splitT > 0.12 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 168 - dx,
              top: -8,
              padding: '3px 12px',
              borderRadius: 8,
              backgroundColor: PAPER.accent,
              color: '#FFFFFF',
              fontFamily: FONT_SANS,
              fontSize: 21,
              fontWeight: 700,
              opacity: splitT,
            }}
          >
            连通块 1
          </div>
          <div
            style={{
              position: 'absolute',
              left: 604 + dx,
              top: -8,
              padding: '3px 12px',
              borderRadius: 8,
              backgroundColor: PAPER.accent,
              color: '#FFFFFF',
              fontFamily: FONT_SANS,
              fontSize: 21,
              fontWeight: 700,
              opacity: splitT,
            }}
          >
            连通块 2
          </div>
        </>
      )}

      {/* Center vertex c (circled & crossed out) */}
      <div
        style={{
          position: 'absolute',
          left: cx - 30,
          top: cy - 30,
          width: 60,
          height: 60,
          borderRadius: '50%',
          backgroundColor: delT > 0.1 ? '#FCEAE5' : PAPER.card,
          border: delT > 0.1 ? `3px dashed ${PAPER.accent}` : `2.6px solid ${PAPER.ink}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: lerp(1, 0.42, splitT),
          zIndex: 4,
        }}
      >
        <Tex math="c" size={32} color={delT > 0.1 ? PAPER.accent : PAPER.ink} />
      </div>

      {/* HandOval + HandCross on deleted center c */}
      {frame >= deleteF && (
        <>
          <HandOval
            width={92}
            height={92}
            frame={frame}
            startF={deleteF}
            durF={14}
            color={PAPER.accent}
            strokeWidth={4}
            style={{ position: 'absolute', left: cx - 46, top: cy - 46, zIndex: 5 }}
          />
          <div style={{ position: 'absolute', left: cx - 28, top: cy - 28, zIndex: 6 }}>
            <HandCross size={56} frame={frame} startF={deleteF + 10} durF={12} color={PAPER.accent} strokeWidth={5.2} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: cx - 64,
              top: cy + 54,
              width: 128,
              textAlign: 'center',
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 700,
              color: PAPER.accent,
              opacity: delT,
            }}
          >
            删掉 1 个点
          </div>
        </>
      )}

      {/* Outer 4 surviving vertices */}
      {[...leftNodes, ...rightNodes].map((n) => (
        <div
          key={n.id}
          style={{
            position: 'absolute',
            left: n.x - 28,
            top: n.y - 28,
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: PAPER.card,
            border: `2.6px solid ${PAPER.ink}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 5,
          }}
        >
          <Tex math={n.id} size={28} color={PAPER.ink} />
        </div>
      ))}
    </div>
  );
};

/* ============================================================================
 * 4. S03 PENTAGON C5 COUNTEREXAMPLE (Warm Paper)
 *    Shows d(u)+d(v)=2+2=4 < 5 (fails Ore), yet C5 IS a Hamiltonian cycle!
 * ============================================================================ */

export const PentagonC5Diagram: React.FC<{
  frame: number;
  enterF: number;
  sumFailF: number;
  cycleTraceF: number;
}> = ({ frame, enterF, sumFailF, cycleTraceF }) => {
  const inT = easeOutQuart(prog(frame, enterF, 16));
  const failT = easeOutCubic(prog(frame, sumFailF, 16));
  const cycT = easeOutCubic(prog(frame, cycleTraceF, 26));

  const W = 280;
  const H = 260;
  const cx = 140;
  const cy = 136;
  const R = 94;
  const pts = [0, 1, 2, 3, 4].map((i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return {
      idx: i + 1,
      x: cx + R * Math.cos(ang),
      y: cy + R * Math.sin(ang),
    };
  });

  const perim = 5 * (2 * R * Math.sin(Math.PI / 5));

  return (
    <div
      style={{
        position: 'relative',
        width: W,
        height: H,
        flexShrink: 0,
        opacity: inT,
        transform: `scale(${lerp(0.94, 1, inT).toFixed(4)})`,
      }}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {/* Non-adjacent comparison dashed line between v1 (idx 0) and v3 (idx 2) */}
        {failT > 0.02 && (
          <line
            x1={pts[0].x}
            y1={pts[0].y}
            x2={pts[2].x}
            y2={pts[2].y}
            stroke={PAPER.accent}
            strokeWidth={3}
            strokeDasharray="7 6"
            opacity={failT * (cycT > 0.3 ? 0.35 : 0.9)}
          />
        )}

        {/* Base pentagon */}
        <polygon
          points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
          fill="none"
          stroke="rgba(23,23,23,0.34)"
          strokeWidth={3.4}
        />

        {/* Animated Hamiltonian cycle stroke */}
        {cycT > 0.01 && (
          <path
            d={`M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y} L ${pts[2].x} ${pts[2].y} L ${pts[3].x} ${pts[3].y} L ${pts[4].x} ${pts[4].y} Z`}
            fill="none"
            stroke={PAPER.accent}
            strokeWidth={5.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={perim + 20}
            strokeDashoffset={(perim + 20) * (1 - cycT)}
          />
        )}
      </svg>

      {pts.map((p, idx) => {
        const isPair = failT > 0.1 && (idx === 0 || idx === 2);
        const isLit = cycT > 0.25;
        return (
          <div
            key={p.idx}
            style={{
              position: 'absolute',
              left: p.x - 22,
              top: p.y - 22,
              width: 44,
              height: 44,
              borderRadius: '50%',
              backgroundColor: isLit || isPair ? '#FCEAE5' : PAPER.card,
              border: isLit || isPair ? `3px solid ${PAPER.accent}` : `2.2px solid ${PAPER.ink}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 4,
            }}
          >
            <Tex math="2" size={24} color={isLit || isPair ? PAPER.accent : PAPER.ink} />
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 5. S04 PLANAR SQUARE + DIAGONAL WITH OUTER FACE CALLOUT (Obsidian Lab)
 *    n = 4, m = 5, r = 3 (R1, R2 inside + vermilion arrow pointing to outer R3!)
 * ============================================================================ */

export const PlanarSquareDiagram: React.FC<{
  frame: number;
  enterF: number;
  innerFacesF: number;
  outerFaceF: number;
}> = ({ frame, enterF, innerFacesF, outerFaceF }) => {
  const inT = easeOutQuart(prog(frame, enterF, 18));
  const innerT = easeOutCubic(prog(frame, innerFacesF, 18));
  const outerT = easeOutCubic(prog(frame, outerFaceF, 20));

  const W = 860;
  const H = 370;
  // Square positioned slightly left of center so outer-face arrow has huge breathing room on the right
  const x0 = 136;
  const y0 = 64;
  const sw = 280;
  const sh = 240;

  const verts = [
    { id: 'v_1', x: x0, y: y0 },
    { id: 'v_2', x: x0 + sw, y: y0 },
    { id: 'v_3', x: x0 + sw, y: y0 + sh },
    { id: 'v_4', x: x0, y: y0 + sh },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width: W,
        height: H,
        margin: '0 auto',
        opacity: inT,
        transform: `translateY(${lerp(18, 0, inT).toFixed(1)}px)`,
      }}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {/* Dashed boundary symbolizing the unbounded outer plane R3 */}
        {outerT > 0.02 && (
          <rect
            x={20}
            y={12}
            width={820}
            height={346}
            rx={18}
            fill="rgba(229, 75, 48, 0.05)"
            stroke={LAB.accent}
            strokeWidth={2.2}
            strokeDasharray="10 8"
            opacity={outerT}
          />
        )}

        {/* Inner face R1 (upper-left triangle) */}
        {innerT > 0.02 && (
          <polygon
            points={`${x0},${y0} ${x0 + sw},${y0} ${x0},${y0 + sh}`}
            fill="rgba(215, 179, 108, 0.16)"
            opacity={innerT}
          />
        )}
        {/* Inner face R2 (lower-right triangle) */}
        {innerT > 0.02 && (
          <polygon
            points={`${x0 + sw},${y0} ${x0 + sw},${y0 + sh} ${x0},${y0 + sh}`}
            fill="rgba(243, 239, 231, 0.09)"
            opacity={innerT}
          />
        )}

        {/* Square edges + 1 diagonal */}
        <rect
          x={x0}
          y={y0}
          width={sw}
          height={sh}
          fill="none"
          stroke={LAB.ink}
          strokeWidth={4}
        />
        <line
          x1={x0 + sw}
          y1={y0}
          x2={x0}
          y2={y0 + sh}
          stroke={LAB.gold}
          strokeWidth={4.2}
          strokeLinecap="round"
        />

        {/* Vermilion curved arrow pointing explicitly to the blank outer space R3 */}
        {outerT > 0.05 && (
          <g opacity={outerT}>
            <path
              d="M 596 154 Q 538 144 484 176"
              fill="none"
              stroke={LAB.accent}
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeDasharray={160}
              strokeDashoffset={160 * (1 - outerT)}
            />
            <polygon
              points="476,181 495,180 486,164"
              fill={LAB.accent}
              opacity={outerT > 0.6 ? 1 : 0}
            />
          </g>
        )}
      </svg>

      {/* Face labels R1 & R2 */}
      {innerT > 0.05 && (
        <>
          <div style={{ position: 'absolute', left: x0 + 62, top: y0 + 54, opacity: innerT }}>
            <Tex math="R_1" size={34} color={LAB.gold} />
          </div>
          <div style={{ position: 'absolute', left: x0 + 174, top: y0 + 148, opacity: innerT }}>
            <Tex math="R_2" size={34} color={LAB.ink} />
          </div>
        </>
      )}

      {/* Outer face R3 callout on right blank area */}
      {outerT > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: 598,
            top: 96,
            width: 224,
            padding: '16px 18px',
            borderRadius: 12,
            backgroundColor: 'rgba(229, 75, 48, 0.14)',
            border: `2px solid ${LAB.accent}`,
            opacity: outerT,
            transform: `translateY(${lerp(10, 0, outerT).toFixed(1)}px)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Tex math="R_3" size={36} color={LAB.accent} />
            <span style={{ fontFamily: FONT_SERIF, fontSize: 27, fontWeight: 700, color: LAB.ink }}>
              外部面！
            </span>
          </div>
          <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted, lineHeight: 1.42 }}>
            图外无穷大空白区域也算 <Tex math="1" size={22} color={LAB.accent} /> 个面
          </div>
        </div>
      )}

      {/* Solid-filled vertices */}
      {verts.map((v) => (
        <div
          key={v.id}
          style={{
            position: 'absolute',
            left: v.x - 24,
            top: v.y - 24,
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: '#161922',
            border: `3px solid ${LAB.ink}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 5,
          }}
        >
          <Tex math={v.id} size={24} color={LAB.ink} />
        </div>
      ))}
    </div>
  );
};

/* ============================================================================
 * 6. S05 K5 & K3,3 GRAPHS (Warm Paper)
 * ============================================================================ */

export const K5GraphDiagram: React.FC<{
  frame: number;
  enterF: number;
}> = ({ frame, enterF }) => {
  const drawT = easeOutCubic(prog(frame, enterF, 24));
  const W = 280;
  const H = 250;
  const cx = 140;
  const cy = 130;
  const R = 94;
  const pts = [0, 1, 2, 3, 4].map((i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return { x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang) };
  });

  const edges: Array<[number, number]> = [];
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      edges.push([i, j]);
    }
  }

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', margin: '0 auto', overflow: 'visible' }}>
      {edges.map(([i, j], idx) => {
        const a = pts[i];
        const b = pts[j];
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        const isChord = Math.abs(i - j) > 1 && !(i === 0 && j === 4);
        const eT = easeOutCubic(prog(frame, enterF + idx * 1.5, 14));
        return (
          <line
            key={`${i}-${j}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={isChord ? 'rgba(217, 68, 41, 0.65)' : PAPER.ink}
            strokeWidth={isChord ? 2.6 : 3.2}
            strokeDasharray={len}
            strokeDashoffset={len * (1 - eT)}
          />
        );
      })}
      {pts.map((p, idx) => (
        <circle
          key={idx}
          cx={p.x}
          cy={p.y}
          r={13}
          fill={PAPER.card}
          stroke={PAPER.ink}
          strokeWidth={3}
          opacity={drawT > 0.05 ? 1 : 0}
        />
      ))}
    </svg>
  );
};

export const K33GraphDiagram: React.FC<{
  frame: number;
  enterF: number;
}> = ({ frame, enterF }) => {
  const drawT = easeOutCubic(prog(frame, enterF, 24));
  const W = 280;
  const H = 250;
  const leftPts = [
    { x: 56, y: 46 },
    { x: 56, y: 126 },
    { x: 56, y: 206 },
  ];
  const rightPts = [
    { x: 224, y: 46 },
    { x: 224, y: 126 },
    { x: 224, y: 206 },
  ];

  const edges: Array<[number, number]> = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      edges.push([i, j]);
    }
  }

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', margin: '0 auto', overflow: 'visible' }}>
      {edges.map(([i, j], idx) => {
        const a = leftPts[i];
        const b = rightPts[j];
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        const eT = easeOutCubic(prog(frame, enterF + idx * 1.6, 14));
        return (
          <line
            key={`${i}-${j}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="rgba(23, 23, 23, 0.52)"
            strokeWidth={2.7}
            strokeDasharray={len}
            strokeDashoffset={len * (1 - eT)}
          />
        );
      })}
      {/* Left bipartition (solid ink border) */}
      {leftPts.map((p, idx) => (
        <circle
          key={`L-${idx}`}
          cx={p.x}
          cy={p.y}
          r={14}
          fill={PAPER.ink}
          stroke={PAPER.ink}
          strokeWidth={2.5}
          opacity={drawT > 0.05 ? 1 : 0}
        />
      ))}
      {/* Right bipartition (vermilion ring) */}
      {rightPts.map((p, idx) => (
        <circle
          key={`R-${idx}`}
          cx={p.x}
          cy={p.y}
          r={14}
          fill="#FCEAE5"
          stroke={PAPER.accent}
          strokeWidth={3.2}
          opacity={drawT > 0.05 ? 1 : 0}
        />
      ))}
    </svg>
  );
};
