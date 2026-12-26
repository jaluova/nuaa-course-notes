import React from 'react';
import { FONT_MONO, FONT_SANS, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCheck, HandCross, HandStrike } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. CAKE PARTITION BOARD — Slices A={1..8} into 3 mod-3 equivalence blocks
 * ============================================================================ */

export interface CakeBlockSpec {
  id: string;
  remLabel: string;
  elements: number[];
  revealF: number;
}

export const CakePartitionBoard: React.FC<{
  frame: number;
  enterStartF: number;
  sliceStartF: number;
  showSizeF: number;
  showSquareF: number;
}> = ({ frame, enterStartF, sliceStartF, showSizeF, showSquareF }) => {
  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));
  const sliceT = easeOutCubic(prog(frame, sliceStartF, 22));
  const sizeIn = easeOutQuart(prog(frame, showSizeF, 16));
  const sqIn = easeOutQuart(prog(frame, showSquareF, 16));

  const blocks: CakeBlockSpec[] = [
    { id: 'r1', remLabel: '余 1', elements: [1, 4, 7], revealF: sliceStartF + 4 },
    { id: 'r2', remLabel: '余 2', elements: [2, 5, 8], revealF: sliceStartF + 14 },
    { id: 'r0', remLabel: '余 0', elements: [3, 6], revealF: sliceStartF + 24 },
  ];

  // Gap expands smoothly as the cake is sliced into 3 separated blocks
  const gapPx = lerp(6, 26, sliceT);

  return (
    <div
      style={{
        width: '100%',
        opacity: baseIn,
        transform: `translateY(${lerp(16, 0, baseIn).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.15fr 1.15fr 0.85fr',
          gap: gapPx,
          alignItems: 'stretch',
        }}
      >
        {blocks.map((blk, idx) => {
          const pop = anticipatePop(frame, blk.revealF, 15, {
            alreadyVisible: true,
            dipScale: 0.96,
            overshootScale: 1.04,
            crouchY: 3,
          });
          const sqPop = anticipatePop(frame, showSquareF + idx * 12, 14, {
            alreadyVisible: true,
            dipScale: 0.94,
            overshootScale: 1.08,
            crouchY: 3,
          });
          const n = blk.elements.length;
          const isAccent = idx === 2;
          return (
            <div
              key={blk.id}
              style={{
                position: 'relative',
                borderRadius: 14,
                padding: '22px 18px 20px',
                backgroundColor:
                  sliceT > 0.1
                    ? isAccent
                      ? 'rgba(215, 179, 108, 0.08)'
                      : 'rgba(243, 239, 231, 0.055)'
                    : 'rgba(243, 239, 231, 0.03)',
                border:
                  sliceT > 0.1
                    ? isAccent
                      ? `2px solid ${LAB.gold}`
                      : `2px solid ${LAB.ruleStrong}`
                    : `1px solid ${LAB.rule}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 16,
                transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
              }}
            >
              {/* Top label */}
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Tex math={`B_{${idx + 1}}`} size={28} color={isAccent ? LAB.gold : LAB.ink} />
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    fontWeight: 600,
                    color: LAB.muted,
                  }}
                >
                  {blk.remLabel}
                </span>
              </div>

              {/* Element tokens */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  padding: '8px 0',
                }}
              >
                {blk.elements.map((val) => (
                  <div
                    key={val}
                    style={{
                      width: 66,
                      height: 66,
                      borderRadius: 12,
                      backgroundColor: 'rgba(243, 239, 231, 0.09)',
                      border: `1.5px solid ${isAccent ? LAB.gold : 'rgba(243,239,231,0.32)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: FONT_MONO,
                      fontSize: 34,
                      fontWeight: 700,
                      color: LAB.ink,
                    }}
                  >
                    {val}
                  </div>
                ))}
              </div>

              {/* Size + squared count row */}
              <div
                style={{
                  width: '100%',
                  paddingTop: 12,
                  borderTop: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minHeight: 40,
                }}
              >
                <div style={{ opacity: sizeIn }}>
                  <Tex math={`|B_{${idx + 1}}|=${n}`} size={26} color={LAB.muted} />
                </div>
                <div
                  style={{
                    opacity: sqIn,
                    transform: `scale(${sqPop.scale.toFixed(4)})`,
                  }}
                >
                  <Tex
                    math={`${n}^2 = ${n * n}`}
                    size={28}
                    color={LAB.accent}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. ZONE MATRIX 3x3 — Main Diagonal (n) vs Off-Diagonal Symmetric Pairs
 * ============================================================================ */

export type ZoneMatrixMode =
  | 'intro'
  | 'zones'
  | 'all'
  | 'refl'
  | 'irrefl'
  | 'sym'
  | 'antisym'
  | 'both';

const PAIR_ID: Record<string, 'A' | 'B' | 'C'> = {
  '0,1': 'A',
  '1,0': 'A',
  '0,2': 'B',
  '2,0': 'B',
  '1,2': 'C',
  '2,1': 'C',
};

export const ZoneMatrix3x3: React.FC<{
  surface: SurfaceName;
  frame: number;
  mode: ZoneMatrixMode;
  enterStartF?: number;
  modeChangeF?: number;
  cellSize?: number;
}> = ({
  surface,
  frame,
  mode,
  enterStartF = 0,
  modeChangeF = 0,
  cellSize = 104,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;
  const gold = isPaper ? '#9B6B16' : LAB.gold;

  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));
  const modeT = easeOutCubic(prog(frame, modeChangeF, 14));

  const renderCell = (r: number, c: number) => {
    const isDiag = r === c;
    const pairKey = PAIR_ID[`${r},${c}`];
    const isPairA = pairKey === 'A';

    let bg = isPaper ? 'rgba(23,23,23,0.03)' : 'rgba(243,239,231,0.04)';
    let border = `1.5px solid ${rule}`;
    let contentTex = '0/1';
    let contentColor: string = muted;
    let subTag = '';
    let contentSize = 30;

    if (mode === 'intro') {
      contentTex = `m_{${r + 1}${c + 1}}`;
      contentColor = ink;
      contentSize = 32;
    } else if (mode === 'zones') {
      if (isDiag) {
        bg = isPaper ? 'rgba(217, 68, 41, 0.14)' : 'rgba(229, 75, 48, 0.22)';
        border = `2.5px solid ${accent}`;
        contentTex = `m_{${r + 1}${c + 1}}`;
        contentColor = accent;
        subTag = '主';
      } else {
        bg = isPaper
          ? isPairA
            ? 'rgba(155, 107, 22, 0.14)'
            : 'rgba(23, 23, 23, 0.06)'
          : isPairA
          ? 'rgba(215, 179, 108, 0.18)'
          : 'rgba(243, 239, 231, 0.08)';
        border = isPairA ? `2px solid ${gold}` : `1.5px dashed ${rule}`;
        contentTex = pairKey;
        contentColor = isPairA ? gold : ink;
        subTag = `对${pairKey}`;
      }
    } else if (mode === 'all') {
      bg = isPaper ? 'rgba(217, 68, 41, 0.10)' : 'rgba(229, 75, 48, 0.16)';
      border = `2px solid ${accent}`;
      contentTex = '0 / 1';
      contentColor = accent;
      subTag = '2种';
    } else if (mode === 'refl') {
      if (isDiag) {
        bg = isPaper ? 'rgba(217, 68, 41, 0.18)' : 'rgba(229, 75, 48, 0.26)';
        border = `2.5px solid ${accent}`;
        contentTex = '1';
        contentColor = accent;
        contentSize = 44;
        subTag = '锁1';
      } else {
        bg = isPaper ? 'rgba(23, 23, 23, 0.04)' : 'rgba(243, 239, 231, 0.05)';
        contentTex = '0 / 1';
        contentColor = ink;
        subTag = '2种';
      }
    } else if (mode === 'irrefl') {
      if (isDiag) {
        bg = isPaper ? 'rgba(217, 68, 41, 0.18)' : 'rgba(229, 75, 48, 0.26)';
        border = `2.5px solid ${accent}`;
        contentTex = '0';
        contentColor = accent;
        contentSize = 44;
        subTag = '锁0';
      } else {
        bg = isPaper ? 'rgba(23, 23, 23, 0.04)' : 'rgba(243, 239, 231, 0.05)';
        contentTex = '0 / 1';
        contentColor = ink;
        subTag = '2种';
      }
    } else if (mode === 'sym') {
      if (isDiag) {
        bg = isPaper ? 'rgba(23, 23, 23, 0.07)' : 'rgba(243, 239, 231, 0.09)';
        border = `2px solid ${ink}`;
        contentTex = '0 / 1';
        contentColor = ink;
        subTag = '2种';
      } else {
        bg = isPaper ? 'rgba(217, 68, 41, 0.11)' : 'rgba(229, 75, 48, 0.16)';
        border = `2px solid ${accent}`;
        contentTex = pairKey === 'A' ? '0 / 1' : pairKey;
        contentColor = accent;
        subTag = `同${pairKey}`;
      }
    } else if (mode === 'antisym') {
      if (isDiag) {
        bg = 'rgba(215, 179, 108, 0.14)';
        border = `2px solid ${LAB.gold}`;
        contentTex = '0 / 1';
        contentColor = LAB.gold;
        subTag = '2种';
      } else {
        bg = isPairA ? 'rgba(229, 75, 48, 0.22)' : 'rgba(229, 75, 48, 0.10)';
        border = isPairA ? `2.5px solid ${LAB.accent}` : `1.5px solid ${LAB.accent}`;
        contentTex = pairKey;
        contentColor = LAB.accent;
        subTag = '3种';
      }
    } else if (mode === 'both') {
      if (isDiag) {
        bg = 'rgba(215, 179, 108, 0.18)';
        border = `2.5px solid ${LAB.gold}`;
        contentTex = '0 / 1';
        contentColor = LAB.gold;
        subTag = '2种';
      } else {
        bg = 'rgba(243, 239, 231, 0.03)';
        border = `1.5px solid ${LAB.rule}`;
        contentTex = '0';
        contentColor = LAB.soft;
        contentSize = 40;
        subTag = '锁0';
      }
    }

    const scalePop =
      mode !== 'intro'
        ? lerp(0.95, 1, clamp01(modeT))
        : 1;

    return (
      <div
        key={`${r}-${c}`}
        style={{
          position: 'relative',
          width: cellSize,
          height: cellSize,
          borderRadius: 12,
          backgroundColor: bg,
          border,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${scalePop.toFixed(4)})`,
        }}
      >
        <Tex math={contentTex} size={contentSize} color={contentColor} />
        {subTag && (
          <div
            style={{
              position: 'absolute',
              right: 7,
              bottom: 5,
              fontFamily: FONT_SANS,
              fontSize: 15,
              fontWeight: 700,
              color: contentColor,
              opacity: 0.78,
              lineHeight: 1,
            }}
          >
            {subTag}
          </div>
        )}
      </div>
    );
  };

  const gridSpan = cellSize * 3 + 12 * 2;

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: baseIn,
        transform: `translateY(${lerp(16, 0, baseIn).toFixed(1)}px)`,
      }}
    >
      {/* Column headers */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `36px repeat(3, ${cellSize}px)`,
          gap: 12,
          marginBottom: 10,
          alignItems: 'center',
          justifyItems: 'center',
        }}
      >
        <span />
        {[1, 2, 3].map((col) => (
          <Tex key={col} math={`${col}`} size={26} color={muted} />
        ))}
      </div>

      {/* Row headers + Bracketed 3x3 matrix */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Row labels */}
        <div
          style={{
            width: 30,
            height: gridSpan,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-around',
            alignItems: 'center',
          }}
        >
          {[1, 2, 3].map((row) => (
            <Tex key={row} math={`${row}`} size={26} color={muted} />
          ))}
        </div>

        {/* Left matrix bracket */}
        <div
          style={{
            width: 14,
            height: gridSpan + 14,
            borderLeft: `3.5px solid ${ink}`,
            borderTop: `3.5px solid ${ink}`,
            borderBottom: `3.5px solid ${ink}`,
            borderRadius: '4px 0 0 4px',
          }}
        />

        {/* 3x3 cells with subtle diagonal guide line */}
        <div
          style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: `repeat(3, ${cellSize}px)`,
            gap: 12,
          }}
        >
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => renderCell(r, c)))}
        </div>

        {/* Right matrix bracket */}
        <div
          style={{
            width: 14,
            height: gridSpan + 14,
            borderRight: `3.5px solid ${ink}`,
            borderTop: `3.5px solid ${ink}`,
            borderBottom: `3.5px solid ${ink}`,
            borderRadius: '0 4px 4px 0',
          }}
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. PAIR COMBO GRID 4 — 4 combinations of (m_ij, m_ji) for Antisymmetry
 * ============================================================================ */

export const PairComboGrid4: React.FC<{
  frame: number;
  revealFrames: [number, number, number, number];
  crossF: number;
}> = ({ frame, revealFrames, crossF }) => {
  const combos: Array<{
    pair: string;
    meaning: string;
    allowed: boolean;
    startF: number;
  }> = [
    { pair: '(0,\\,0)', meaning: '两边都没边', allowed: true, startF: revealFrames[0] },
    { pair: '(1,\\,0)', meaning: '只有单向边', allowed: true, startF: revealFrames[1] },
    { pair: '(0,\\,1)', meaning: '只有反向边', allowed: true, startF: revealFrames[2] },
    { pair: '(1,\\,1)', meaning: '双向撞车！', allowed: false, startF: revealFrames[3] },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: 16,
        width: '100%',
      }}
    >
      {combos.map((c) => {
        const t = easeOutQuart(prog(frame, c.startF, 14));
        const pop = anticipatePop(frame, c.startF, 14, {
          alreadyVisible: false,
          dipScale: 0.94,
          overshootScale: 1.06,
          crouchY: 3,
        });
        const isForbidden = !c.allowed;
        const struck = isForbidden && frame >= crossF;
        return (
          <div
            key={c.pair}
            style={{
              position: 'relative',
              borderRadius: 14,
              padding: '22px 12px 18px',
              backgroundColor: isForbidden
                ? struck
                  ? 'rgba(229, 75, 48, 0.20)'
                  : 'rgba(243, 239, 231, 0.05)'
                : 'rgba(243, 239, 231, 0.06)',
              border: isForbidden
                ? `2px solid ${struck ? LAB.accent : LAB.ruleStrong}`
                : `1.5px solid ${LAB.ruleStrong}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              opacity: t,
              transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
            }}
          >
            <Tex
              math={c.pair}
              size={38}
              color={isForbidden ? LAB.accent : LAB.ink}
            />
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 21,
                fontWeight: 600,
                color: isForbidden ? LAB.accent : LAB.muted,
                textAlign: 'center',
              }}
            >
              {c.meaning}
            </div>
            <div style={{ height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {c.allowed ? (
                <HandCheck
                  size={38}
                  frame={frame}
                  startF={c.startF + 6}
                  durF={12}
                  color={LAB.gold}
                  strokeWidth={5}
                />
              ) : (
                <HandCross
                  size={38}
                  frame={frame}
                  startF={crossF}
                  durF={12}
                  color={LAB.accent}
                  strokeWidth={5.2}
                />
              )}
            </div>
            {isForbidden && (
              <HandStrike
                width={175}
                height={38}
                frame={frame}
                startF={crossF + 4}
                durF={14}
                color={LAB.accent}
                strokeWidth={4.5}
                style={{ top: 24, left: 20 }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 4. BALLS & BOXES DIAGRAM — Functions, Injections, Surjections (IE Empty Boxes)
 * ============================================================================ */

export const BallsBoxesRow: React.FC<{
  frame: number;
  mode: 'all' | 'inj';
  enterStartF: number;
}> = ({ frame, mode, enterStartF }) => {
  const t = easeOutQuart(prog(frame, enterStartF, 18));
  const isAll = mode === 'all';
  const balls = isAll ? ['a_1', 'a_2', 'a_3', 'a_4'] : ['b_1', 'b_2', 'b_3'];
  const boxes = isAll ? ['b_1', 'b_2', 'b_3'] : ['a_1', 'a_2', 'a_3', 'a_4'];
  const choices = isAll ? ['3', '3', '3', '3'] : ['4', '3', '2'];

  // Sample arrows illustrating valid mapping
  const ballXs = isAll ? [140, 340, 540, 740] : [200, 440, 680];
  const boxXs = isAll ? [200, 440, 680] : [140, 340, 540, 740];
  const sampleMap = isAll ? [0, 2, 0, 1] : [0, 2, 3];

  return (
    <div
      style={{
        width: '100%',
        opacity: t,
        transform: `translateY(${lerp(16, 0, t).toFixed(1)}px)`,
      }}
    >
      <svg width={880} height={240} viewBox="0 0 880 240" style={{ display: 'block', margin: '0 auto', overflow: 'visible' }}>
        <defs>
          <marker id="ep14ArrowInk" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M 1 1 L 9 5 L 1 9 Z" fill={PAPER.accent} />
          </marker>
        </defs>

        {/* Mapping arrows */}
        {ballXs.map((bx, i) => {
          const tx = boxXs[sampleMap[i]];
          const drawT = easeOutCubic(prog(frame, enterStartF + 16 + i * 10, 16));
          const x1 = bx;
          const y1 = 88;
          const x2 = tx;
          const y2 = 166;
          const cx = lerp(x1, x2, 0.5);
          const cy = 128;
          const len = Math.hypot(x2 - x1, y2 - y1) + 40;
          return (
            <path
              key={i}
              d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
              fill="none"
              stroke={PAPER.accent}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - drawT)}
              opacity={drawT > 0.02 ? 0.85 : 0}
              markerEnd="url(#ep14ArrowInk)"
            />
          );
        })}

        {/* Top Balls */}
        {ballXs.map((bx, i) => (
          <g key={`ball-${i}`}>
            <circle
              cx={bx}
              cy={56}
              r={32}
              fill={PAPER.card}
              stroke={PAPER.ink}
              strokeWidth={2.5}
            />
            <text
              x={bx}
              y={16}
              textAnchor="middle"
              fill={PAPER.accent}
              fontFamily={FONT_MONO}
              fontSize={22}
              fontWeight={700}
            >
              {choices[i]} 选
            </text>
          </g>
        ))}

        {/* Bottom Boxes */}
        {boxXs.map((tx, j) => (
          <g key={`box-${j}`}>
            <rect
              x={tx - 46}
              y={174}
              width={92}
              height={54}
              rx={10}
              fill={
                !isAll && j === 1
                  ? 'rgba(23, 23, 23, 0.03)'
                  : 'rgba(217, 68, 41, 0.09)'
              }
              stroke={!isAll && j === 1 ? PAPER.ruleStrong : PAPER.accent}
              strokeWidth={2.2}
              strokeDasharray={!isAll && j === 1 ? '6 4' : undefined}
            />
          </g>
        ))}
      </svg>

      {/* Overlay KaTeX labels aligned cleanly over SVG balls & boxes */}
      <div style={{ position: 'relative', width: 880, height: 0, margin: '0 auto' }}>
        {ballXs.map((bx, i) => (
          <div
            key={`blbl-${i}`}
            style={{
              position: 'absolute',
              left: bx - 28,
              top: -201,
              width: 56,
              textAlign: 'center',
            }}
          >
            <Tex math={balls[i]} size={28} color={PAPER.ink} />
          </div>
        ))}
        {boxXs.map((tx, j) => (
          <div
            key={`xlbl-${j}`}
            style={{
              position: 'absolute',
              left: tx - 32,
              top: -54,
              width: 64,
              textAlign: 'center',
            }}
          >
            <Tex math={boxes[j]} size={28} color={PAPER.ink} />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Compact 3-box Inclusion-Exclusion icon triplet for Surjection visual.
 */
export const EmptyBoxTriplet: React.FC<{
  emptyCount: 0 | 1 | 2;
  frame: number;
  startF: number;
}> = ({ emptyCount, frame, startF }) => {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      {[0, 1, 2].map((idx) => {
        const isEmpty = idx < emptyCount;
        return (
          <div
            key={idx}
            style={{
              position: 'relative',
              width: 44,
              height: 44,
              borderRadius: 8,
              border: isEmpty ? `2px dashed ${PAPER.accent}` : `2px solid ${PAPER.ink}`,
              backgroundColor: isEmpty ? 'rgba(217, 68, 41, 0.08)' : PAPER.card,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_MONO,
              fontSize: 18,
              fontWeight: 700,
              color: isEmpty ? PAPER.accent : PAPER.ink,
            }}
          >
            {!isEmpty && `b${idx + 1}`}
            {isEmpty && (
              <HandCross
                size={30}
                frame={frame}
                startF={startF + idx * 6}
                durF={10}
                color={PAPER.accent}
                strokeWidth={4.5}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
