import React from 'react';
import { FONT_MONO, FONT_SANS, LAB, PAPER } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandOval } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. EDGE DEGREE DEMO + SELF-LOOP DEMO — S02 Handshake Theorem (Obsidian Lab)
 * ============================================================================ */

export const EdgeDegreeDemo: React.FC<{
  frame: number;
  edgeStartF: number;
  loopStartF: number;
  ovalStartF: number;
}> = ({ frame, edgeStartF, loopStartF, ovalStartF }) => {
  const edgeT = easeOutCubic(prog(frame, edgeStartF, 18));
  const endPopL = anticipatePop(frame, edgeStartF + 10, 14, {
    alreadyVisible: true,
    dipScale: 0.92,
    overshootScale: 1.14,
    crouchY: 2,
  });
  const endPopR = anticipatePop(frame, edgeStartF + 12, 14, {
    alreadyVisible: true,
    dipScale: 0.92,
    overshootScale: 1.14,
    crouchY: 2,
  });

  const showLoop = frame >= loopStartF - 6;
  const loopT = easeOutCubic(prog(frame, loopStartF, 20));
  const loopPop = anticipatePop(frame, loopStartF + 16, 14, {
    alreadyVisible: true,
    dipScale: 0.93,
    overshootScale: 1.12,
    crouchY: 2,
  });

  const edgeLen = 220;
  const loopPerim = 240;

  return (
    <div style={{ display: 'flex', gap: 28, alignItems: 'stretch' }}>
      {/* Left Box: 1 Edge -> 2 Endpoints -> +2 Degrees */}
      <div
        style={{
          flex: 1.15,
          padding: '22px 24px 20px',
          borderRadius: 14,
          backgroundColor: 'rgba(243, 239, 231, 0.04)',
          border: `1.5px solid ${LAB.ruleStrong}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: LAB.muted }}>
          每条普通边：两头各加 1 度
        </div>
        <svg width={360} height={168} viewBox="0 0 360 168" style={{ overflow: 'visible', marginTop: 8 }}>
          {/* Base faint track */}
          <line x1={70} y1={78} x2={290} y2={78} stroke="rgba(243,239,231,0.16)" strokeWidth={3} />
          {/* Animated vermilion edge */}
          <line
            x1={70}
            y1={78}
            x2={290}
            y2={78}
            stroke={LAB.accent}
            strokeWidth={5.2}
            strokeLinecap="round"
            strokeDasharray={edgeLen}
            strokeDashoffset={edgeLen * (1 - edgeT)}
          />
          {/* Left endpoint highlight ring */}
          {edgeT > 0.25 && (
            <circle
              cx={70}
              cy={78}
              r={31}
              fill="rgba(229, 75, 48, 0.20)"
              stroke={LAB.accent}
              strokeWidth={2}
              opacity={edgeT}
            />
          )}
          {/* Right endpoint highlight ring */}
          {edgeT > 0.65 && (
            <circle
              cx={290}
              cy={78}
              r={31}
              fill="rgba(229, 75, 48, 0.20)"
              stroke={LAB.accent}
              strokeWidth={2}
              opacity={clamp01((edgeT - 0.5) * 2)}
            />
          )}
          {/* Left vertex */}
          <circle
            cx={70}
            cy={78}
            r={22}
            fill="#1D1414"
            stroke={edgeT > 0.25 ? LAB.accent : LAB.ruleStrong}
            strokeWidth={3}
          />
          <text
            x={70}
            y={86}
            textAnchor="middle"
            fill={LAB.ink}
            fontFamily={FONT_MONO}
            fontSize={24}
            fontWeight={700}
          >
            u
          </text>
          {/* Right vertex */}
          <circle
            cx={290}
            cy={78}
            r={22}
            fill="#1D1414"
            stroke={edgeT > 0.65 ? LAB.accent : LAB.ruleStrong}
            strokeWidth={3}
          />
          <text
            x={290}
            y={86}
            textAnchor="middle"
            fill={LAB.ink}
            fontFamily={FONT_MONO}
            fontSize={24}
            fontWeight={700}
          >
            v
          </text>
          {/* +1 degree labels */}
          {edgeT > 0.4 && (
            <g transform={`translate(70, 26) scale(${endPopL.scale.toFixed(3)})`}>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fill={LAB.accent}
                fontFamily={FONT_MONO}
                fontSize={26}
                fontWeight={700}
              >
                +1 度
              </text>
            </g>
          )}
          {edgeT > 0.75 && (
            <g transform={`translate(290, 26) scale(${endPopR.scale.toFixed(3)})`}>
              <text
                x={0}
                y={0}
                textAnchor="middle"
                fill={LAB.accent}
                fontFamily={FONT_MONO}
                fontSize={26}
                fontWeight={700}
              >
                +1 度
              </text>
            </g>
          )}
          {/* Edge label */}
          <text
            x={180}
            y={152}
            textAnchor="middle"
            fill={LAB.gold}
            fontFamily={FONT_SANS}
            fontSize={23}
            fontWeight={700}
            opacity={edgeT}
          >
            1 条边 → 贡献 2 个度
          </text>
        </svg>
      </div>

      {/* Right Box: Self-Loop Trap -> 1 Self-Loop = 2 Degrees */}
      <div
        style={{
          flex: 1,
          padding: '22px 24px 20px',
          borderRadius: 14,
          backgroundColor: showLoop ? 'rgba(229, 75, 48, 0.08)' : 'rgba(243, 239, 231, 0.03)',
          border: `1.5px solid ${showLoop ? LAB.accent : LAB.rule}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: showLoop ? easeOutQuart(prog(frame, loopStartF - 6, 16)) : 0.22,
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: LAB.accent }}>
          高频陷阱：自环算几度？
        </div>
        <div style={{ position: 'relative', width: 290, height: 168, marginTop: 8 }}>
          <svg width={290} height={130} viewBox="0 0 290 130" style={{ overflow: 'visible' }}>
            {/* Self-loop teardrop curve rooted at vertex (145, 78) */}
            <path
              d="M 131 60 C 82 -2, 208 -2, 159 60"
              fill="none"
              stroke={LAB.accent}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray={loopPerim}
              strokeDashoffset={loopPerim * (1 - loopT)}
            />
            {/* Two attachment endpoint dots showing BOTH ends touch v */}
            {loopT > 0.3 && (
              <circle cx={131} cy={59} r={7} fill={LAB.gold} opacity={loopT} />
            )}
            {loopT > 0.75 && (
              <circle cx={159} cy={59} r={7} fill={LAB.gold} opacity={loopT} />
            )}
            {/* Vertex v */}
            <circle
              cx={145}
              cy={80}
              r={22}
              fill="#261310"
              stroke={LAB.accent}
              strokeWidth={3.2}
            />
            <text
              x={145}
              y={88}
              textAnchor="middle"
              fill={LAB.ink}
              fontFamily={FONT_MONO}
              fontSize={24}
              fontWeight={700}
            >
              v
            </text>
            {/* +1 left and +1 right labels */}
            {loopT > 0.5 && (
              <>
                <text x={78} y={44} textAnchor="middle" fill={LAB.gold} fontFamily={FONT_MONO} fontSize={23} fontWeight={700}>
                  +1
                </text>
                <text x={212} y={44} textAnchor="middle" fill={LAB.gold} fontFamily={FONT_MONO} fontSize={23} fontWeight={700}>
                  +1
                </text>
              </>
            )}
          </svg>
          {/* Bottom highlight label with HandOval cleanly separated below v */}
          {loopT > 0.7 && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 2,
                display: 'flex',
                justifyContent: 'center',
                transform: `scale(${loopPop.scale.toFixed(3)})`,
              }}
            >
              <div style={{ position: 'relative', padding: '4px 18px' }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                  1 个自环 = 2 度
                </span>
                <HandOval
                  width={220}
                  height={52}
                  frame={frame}
                  startF={ovalStartF}
                  durF={16}
                  color={LAB.accent}
                  strokeWidth={3.6}
                  style={{ position: 'absolute', left: -8, top: -6 }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. 3-NODE DIRECTED GRAPH — S03 Adjacency Matrix (Warm Paper)
 *    Edges: v1->v2, v2->v3, v3->v1, v1->v3 (v1<->v3 curved cleanly apart!)
 * ============================================================================ */

export const DirectedGraph3: React.FC<{
  frame: number;
  enterStartF: number;
  highlightPath2F?: number; // highlight v1->v2->v3 (2-step walk)
  highlightCyclesF?: number; // highlight v1->v3->v1 & v3->v1->v3 (2-step cycles)
  width?: number;
  height?: number;
}> = ({
  frame,
  enterStartF,
  highlightPath2F = 99999,
  highlightCyclesF = 99999,
  width = 430,
  height = 310,
}) => {
  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));
  const pathActive = frame >= highlightPath2F && frame < highlightCyclesF;
  const pathT1 = easeOutCubic(prog(frame, highlightPath2F, 14));
  const pathT2 = easeOutCubic(prog(frame, highlightPath2F + 14, 14));
  const cycleActive = frame >= highlightCyclesF;
  const cycleT = easeOutCubic(prog(frame, highlightCyclesF, 18));

  const R = 32;
  const v1 = { id: 'v1', tex: 'v_1', x: 92, y: 78 };
  const v2 = { id: 'v2', tex: 'v_2', x: 338, y: 78 };
  const v3 = { id: 'v3', tex: 'v_3', x: 215, y: 248 };
  const nodes = [v1, v2, v3];

  // Helper for straight edge shortened by R + margin at both ends
  const shorten = (a: { x: number; y: number }, b: { x: number; y: number }, padStart = R + 4, padEnd = R + 12) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy);
    return {
      x1: a.x + (dx / d) * padStart,
      y1: a.y + (dy / d) * padStart,
      x2: b.x - (dx / d) * padEnd,
      y2: b.y - (dy / d) * padEnd,
      len: d - padStart - padEnd,
    };
  };

  const e12 = shorten(v1, v2);
  const e23 = shorten(v2, v3);

  // Curved bidirectional pair between v1(92,78) and v3(215,248)
  // Vector v1->v3 = (123, 170), perpendicular unit = (-0.810, 0.586)
  // v1->v3 bows inner-right; v3->v1 bows outer-left -> cleanly separated!
  const p13 = 'M 116 102 Q 186 142 204 211';
  const p31 = 'M 190 227 Q 112 184 99 114';

  const markerIdBase = 'ep05-arr-ink';
  const markerIdRed = 'ep05-arr-red';

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        opacity: baseIn,
        transform: `translateY(${lerp(14, 0, baseIn).toFixed(1)}px)`,
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0, overflow: 'visible', zIndex: 1 }}>
        <defs>
          <marker id={markerIdBase} viewBox="0 0 12 12" refX="9" refY="6" markerWidth="8" markerHeight="8" orient="auto">
            <path d="M 1 1 L 10 6 L 1 11 z" fill="rgba(23,23,23,0.68)" />
          </marker>
          <marker id={markerIdRed} viewBox="0 0 12 12" refX="9" refY="6" markerWidth="8.5" markerHeight="8.5" orient="auto">
            <path d="M 1 1 L 10 6 L 1 11 z" fill={PAPER.accent} />
          </marker>
        </defs>

        {/* Base edges */}
        {/* v1 -> v2 */}
        <line
          x1={e12.x1}
          y1={e12.y1}
          x2={e12.x2}
          y2={e12.y2}
          stroke={pathActive ? 'rgba(217,68,41,0.22)' : 'rgba(23,23,23,0.56)'}
          strokeWidth={3.2}
          markerEnd={pathActive ? undefined : `url(#${markerIdBase})`}
        />
        {/* v2 -> v3 */}
        <line
          x1={e23.x1}
          y1={e23.y1}
          x2={e23.x2}
          y2={e23.y2}
          stroke={pathActive ? 'rgba(217,68,41,0.22)' : 'rgba(23,23,23,0.56)'}
          strokeWidth={3.2}
          markerEnd={pathActive ? undefined : `url(#${markerIdBase})`}
        />
        {/* v1 -> v3 (inner curve) */}
        <path
          d={p13}
          fill="none"
          stroke={cycleActive ? PAPER.accent : pathActive ? 'rgba(23,23,23,0.20)' : 'rgba(23,23,23,0.56)'}
          strokeWidth={cycleActive ? 4.8 : 3.0}
          markerEnd={`url(#${cycleActive ? markerIdRed : markerIdBase})`}
          opacity={cycleActive ? 0.4 + 0.6 * cycleT : 1}
        />
        {/* v3 -> v1 (outer curve) */}
        <path
          d={p31}
          fill="none"
          stroke={cycleActive ? PAPER.accent : pathActive ? 'rgba(23,23,23,0.20)' : 'rgba(23,23,23,0.56)'}
          strokeWidth={cycleActive ? 4.8 : 3.0}
          markerEnd={`url(#${cycleActive ? markerIdRed : markerIdBase})`}
          opacity={cycleActive ? 0.4 + 0.6 * cycleT : 1}
        />

        {/* Highlighted 2-step path: v1 -> v2 -> v3 */}
        {pathActive && pathT1 > 0.01 && (
          <line
            x1={e12.x1}
            y1={e12.y1}
            x2={lerp(e12.x1, e12.x2, pathT1)}
            y2={lerp(e12.y1, e12.y2, pathT1)}
            stroke={PAPER.accent}
            strokeWidth={5.6}
            strokeLinecap="round"
            markerEnd={`url(#${markerIdRed})`}
          />
        )}
        {pathActive && pathT2 > 0.01 && (
          <line
            x1={e23.x1}
            y1={e23.y1}
            x2={lerp(e23.x1, e23.x2, pathT2)}
            y2={lerp(e23.y1, e23.y2, pathT2)}
            stroke={PAPER.accent}
            strokeWidth={5.6}
            strokeLinecap="round"
            markerEnd={`url(#${markerIdRed})`}
          />
        )}
      </svg>

      {/* Step badges for highlighted 2-step walk */}
      {pathActive && pathT1 > 0.5 && (
        <div
          style={{
            position: 'absolute',
            left: 192,
            top: 32,
            padding: '2px 10px',
            borderRadius: 8,
            backgroundColor: PAPER.accent,
            color: '#FFFFFF',
            fontFamily: FONT_SANS,
            fontSize: 20,
            fontWeight: 700,
            zIndex: 4,
          }}
        >
          第 1 步
        </div>
      )}
      {pathActive && pathT2 > 0.5 && (
        <div
          style={{
            position: 'absolute',
            left: 294,
            top: 158,
            padding: '2px 10px',
            borderRadius: 8,
            backgroundColor: PAPER.accent,
            color: '#FFFFFF',
            fontFamily: FONT_SANS,
            fontSize: 20,
            fontWeight: 700,
            zIndex: 4,
          }}
        >
          第 2 步
        </div>
      )}

      {/* Vertices */}
      {nodes.map((n) => {
        const isLit =
          (pathActive && (n.id === 'v1' || n.id === 'v2' || n.id === 'v3')) ||
          (cycleActive && (n.id === 'v1' || n.id === 'v3'));
        return (
          <div
            key={n.id}
            style={{
              position: 'absolute',
              left: n.x - R,
              top: n.y - R,
              width: R * 2,
              height: R * 2,
              borderRadius: '50%',
              backgroundColor: isLit ? '#FCEAE5' : PAPER.card,
              border: isLit ? `3.2px solid ${PAPER.accent}` : `2.4px solid rgba(23,23,23,0.72)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              zIndex: 5,
            }}
          >
            <Tex math={n.tex} size={32} color={isLit ? PAPER.accent : PAPER.ink} />
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 3. CLEAN 3×3 MATRIX DISPLAY WITH ROW / COL / CELL / DIAG HIGHLIGHTS
 * ============================================================================ */

export const Matrix3x3: React.FC<{
  titleTex: string;
  values: number[][];
  frame: number;
  enterStartF?: number;
  highlightRow?: number | null;
  highlightCol?: number | null;
  highlightCell?: [number, number] | null;
  highlightAllNonZero?: boolean;
  highlightDiag?: boolean;
  cellSize?: number;
}> = ({
  titleTex,
  values,
  frame,
  enterStartF = 0,
  highlightRow = null,
  highlightCol = null,
  highlightCell = null,
  highlightAllNonZero = false,
  highlightDiag = false,
  cellSize = 68,
}) => {
  const inT = easeOutQuart(prog(frame, enterStartF, 16));
  const labels = ['v_1', 'v_2', 'v_3'];

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: inT,
        transform: `translateY(${lerp(14, 0, inT).toFixed(1)}px)`,
      }}
    >
      {/* Matrix Label & Column Headers */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 72, display: 'flex', justifyContent: 'flex-end' }}>
          <Tex math={titleTex} size={38} color={PAPER.ink} />
        </div>

        <div>
          {/* Column headers */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `44px repeat(3, ${cellSize}px)`,
              gap: 6,
              marginBottom: 8,
              alignItems: 'center',
              justifyItems: 'center',
            }}
          >
            <div />
            {labels.map((lb, c) => (
              <div key={`ch-${lb}`}>
                <Tex
                  math={lb}
                  size={24}
                  color={highlightCol === c ? PAPER.accent : PAPER.muted}
                />
              </div>
            ))}
          </div>

          {/* Matrix Body with clean editorial brackets */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {/* Row headers column */}
            <div
              style={{
                width: 44,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                alignItems: 'center',
              }}
            >
              {labels.map((lb, r) => (
                <div
                  key={`rh-${lb}`}
                  style={{
                    height: cellSize,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Tex
                    math={lb}
                    size={24}
                    color={highlightRow === r ? PAPER.accent : PAPER.muted}
                  />
                </div>
              ))}
            </div>

            {/* Left square bracket */}
            <div
              style={{
                width: 12,
                height: cellSize * 3 + 22,
                borderLeft: `3px solid ${PAPER.ink}`,
                borderTop: `3px solid ${PAPER.ink}`,
                borderBottom: `3px solid ${PAPER.ink}`,
                borderRadius: '4px 0 0 4px',
                marginRight: 6,
              }}
            />

            {/* 3x3 Cells */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(3, ${cellSize}px)`,
                gap: 6,
              }}
            >
              {values.map((row, r) =>
                row.map((val, c) => {
                  const isCell = highlightCell && highlightCell[0] === r && highlightCell[1] === c;
                  const isRow = highlightRow === r;
                  const isCol = highlightCol === c;
                  const isDiag = highlightDiag && r === c;
                  const isNonZeroAll = highlightAllNonZero && val > 0;

                  const bg = isCell || isDiag
                    ? 'rgba(217, 68, 41, 0.16)'
                    : isNonZeroAll
                    ? 'rgba(217, 68, 41, 0.12)'
                    : isRow && isCol
                    ? 'rgba(217, 68, 41, 0.22)'
                    : isRow
                    ? 'rgba(217, 68, 41, 0.10)'
                    : isCol
                    ? 'rgba(215, 179, 108, 0.26)'
                    : PAPER.card;

                  const border = isCell || isDiag
                    ? `2.6px solid ${PAPER.accent}`
                    : isNonZeroAll
                    ? `2px solid rgba(217, 68, 41, 0.65)`
                    : isRow
                    ? `1.5px solid rgba(217, 68, 41, 0.45)`
                    : isCol
                    ? `1.5px solid rgba(176, 128, 36, 0.55)`
                    : `1px solid ${PAPER.rule}`;

                  const textColor =
                    isCell || isDiag || isNonZeroAll || isRow
                      ? PAPER.accent
                      : val === 0
                      ? PAPER.soft
                      : PAPER.ink;

                  return (
                    <div
                      key={`c-${r}-${c}`}
                      style={{
                        width: cellSize,
                        height: cellSize,
                        borderRadius: 10,
                        backgroundColor: bg,
                        border,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxSizing: 'border-box',
                      }}
                    >
                      <Tex math={String(val)} size={36} color={textColor} />
                    </div>
                  );
                })
              )}
            </div>

            {/* Right square bracket */}
            <div
              style={{
                width: 12,
                height: cellSize * 3 + 22,
                borderRight: `3px solid ${PAPER.ink}`,
                borderTop: `3px solid ${PAPER.ink}`,
                borderBottom: `3px solid ${PAPER.ink}`,
                borderRadius: '0 4px 4px 0',
                marginLeft: 6,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. DIJKSTRA 5-NODE PLANAR WEIGHTED GRAPH — S04 (Obsidian Lab, zero crossings!)
 *    Edges: v1-v2:2, v1-v3:6, v2-v3:3, v2-v4:7, v3-v4:1, v3-v5:5, v4-v5:2
 * ============================================================================ */

export interface DijkstraTiming {
  lock1F: number; // lock v1=0 -> v2=2, v3=6
  lock2F: number; // lock v2=2
  relax3F: number; // v2->v3: 2+3=5 < 6; v4=9
  lock3F: number; // lock v3=5
  relax4F: number; // v3->v4: 5+1=6 < 9; v5=10
  lock4F: number; // lock v4=6
  relax5F: number; // v4->v5: 6+2=8 < 10
  lock5F: number; // lock v5=8
  pathF: number; // highlight shortest path v1->v2->v3->v4->v5
}

interface DNode {
  id: number;
  tex: string;
  x: number;
  y: number;
  tagDx: number; // offset for distance pill relative to node center
  tagDy: number;
}

interface DEdge {
  id: string;
  u: number;
  v: number;
  w: number;
  lx: number;
  ly: number;
  onShortestPath: boolean;
}

const D_NODES: DNode[] = [
  { id: 1, tex: 'v_1', x: 96, y: 196, tagDx: 0, tagDy: -54 },
  { id: 2, tex: 'v_2', x: 318, y: 74, tagDx: -64, tagDy: -28 },
  { id: 3, tex: 'v_3', x: 342, y: 312, tagDx: -68, tagDy: 24 },
  { id: 4, tex: 'v_4', x: 598, y: 92, tagDx: 66, tagDy: -26 },
  { id: 5, tex: 'v_5', x: 804, y: 214, tagDx: 0, tagDy: 56 },
];

const D_EDGES: DEdge[] = [
  { id: '1-2', u: 1, v: 2, w: 2, lx: -18, ly: -22, onShortestPath: true },
  { id: '1-3', u: 1, v: 3, w: 6, lx: -18, ly: 22, onShortestPath: false },
  { id: '2-3', u: 2, v: 3, w: 3, lx: -30, ly: 0, onShortestPath: true },
  { id: '2-4', u: 2, v: 4, w: 7, lx: 0, ly: -28, onShortestPath: false },
  { id: '3-4', u: 3, v: 4, w: 1, lx: 28, ly: 14, onShortestPath: true },
  { id: '3-5', u: 3, v: 5, w: 5, lx: 10, ly: 26, onShortestPath: false },
  { id: '4-5', u: 4, v: 5, w: 2, lx: 22, ly: -20, onShortestPath: true },
];

export const DijkstraGraph5: React.FC<{
  frame: number;
  enterStartF: number;
  timing: DijkstraTiming;
}> = ({ frame, enterStartF, timing }) => {
  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));
  const nodeMap = new Map(D_NODES.map((n) => [n.id, n]));
  const W = 900;
  const H = 384;
  const R = 32;

  const isLocked = (id: number) =>
    (id === 1 && frame >= timing.lock1F) ||
    (id === 2 && frame >= timing.lock2F) ||
    (id === 3 && frame >= timing.lock3F) ||
    (id === 4 && frame >= timing.lock4F) ||
    (id === 5 && frame >= timing.lock5F);

  const getDist = (id: number): string => {
    if (id === 1) return frame >= timing.lock1F ? '0' : '0';
    if (id === 2) return frame >= timing.lock1F ? '2' : '\\infty';
    if (id === 3) {
      if (frame >= timing.relax3F) return '5';
      if (frame >= timing.lock1F) return '6';
      return '\\infty';
    }
    if (id === 4) {
      if (frame >= timing.relax4F) return '6';
      if (frame >= timing.relax3F + 75) return '9';
      return '\\infty';
    }
    if (id === 5) {
      if (frame >= timing.relax5F) return '8';
      if (frame >= timing.relax4F + 80) return '10';
      return '\\infty';
    }
    return '\\infty';
  };

  // Which edge is actively being relaxed right now?
  const activeRelaxEdgeId =
    frame >= timing.relax5F && frame < timing.lock5F
      ? '4-5'
      : frame >= timing.relax4F && frame < timing.lock4F
      ? '3-4'
      : frame >= timing.relax3F && frame < timing.lock3F
      ? '2-3'
      : null;

  const showPath = frame >= timing.pathF;
  const pathOrder = ['1-2', '2-3', '3-4', '4-5'];

  return (
    <div
      style={{
        position: 'relative',
        width: W,
        height: H,
        margin: '0 auto',
        opacity: baseIn,
        transform: `translateY(${lerp(14, 0, baseIn).toFixed(1)}px)`,
      }}
    >
      {/* Layer 1: SVG Edges */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', inset: 0, overflow: 'visible', zIndex: 1 }}
      >
        {D_EDGES.map((e) => {
          const a = nodeMap.get(e.u)!;
          const b = nodeMap.get(e.v)!;
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const isRelaxing = activeRelaxEdgeId === e.id;
          const pIdx = pathOrder.indexOf(e.id);
          const pathT =
            showPath && pIdx >= 0
              ? easeOutCubic(prog(frame, timing.pathF + pIdx * 10, 14))
              : 0;

          const baseStroke = showPath && !e.onShortestPath
            ? 'rgba(243, 239, 231, 0.14)'
            : 'rgba(243, 239, 231, 0.34)';

          return (
            <g key={e.id}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={baseStroke}
                strokeWidth={2.8}
                strokeLinecap="round"
              />
              {isRelaxing && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={LAB.gold}
                  strokeWidth={5.2}
                  strokeLinecap="round"
                />
              )}
              {pathT > 0.01 && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={LAB.accent}
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - pathT)}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Layer 2: Edge Weight Badges */}
      {D_EDGES.map((e) => {
        const a = nodeMap.get(e.u)!;
        const b = nodeMap.get(e.v)!;
        const mx = (a.x + b.x) / 2 + e.lx;
        const my = (a.y + b.y) / 2 + e.ly;
        const isRelaxing = activeRelaxEdgeId === e.id;
        const isPath = showPath && e.onShortestPath;
        const isDim = showPath && !e.onShortestPath;

        return (
          <div
            key={`dw-${e.id}`}
            style={{
              position: 'absolute',
              left: mx - 19,
              top: my - 19,
              width: 38,
              height: 38,
              borderRadius: 9,
              backgroundColor: isPath
                ? LAB.accent
                : isRelaxing
                ? '#2B2212'
                : '#14171F',
              border: isPath
                ? `2px solid ${LAB.accent}`
                : isRelaxing
                ? `2px solid ${LAB.gold}`
                : `1.5px solid ${isDim ? 'rgba(243,239,231,0.12)' : LAB.ruleStrong}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: isDim ? 0.36 : 1,
              zIndex: 3,
            }}
          >
            <Tex
              math={String(e.w)}
              size={26}
              color={isPath ? '#FFFFFF' : isRelaxing ? LAB.gold : LAB.ink}
            />
          </div>
        );
      })}

      {/* Layer 3: Vertices + Live Distance Tags */}
      {D_NODES.map((n) => {
        const locked = isLocked(n.id);
        const distTex = getDist(n.id);
        const justRelaxed =
          (n.id === 3 && frame >= timing.relax3F && frame < timing.lock3F) ||
          (n.id === 4 && frame >= timing.relax4F && frame < timing.lock4F) ||
          (n.id === 5 && frame >= timing.relax5F && frame < timing.lock5F);

        return (
          <React.Fragment key={`dn-${n.id}`}>
            <div
              style={{
                position: 'absolute',
                left: n.x - R,
                top: n.y - R,
                width: R * 2,
                height: R * 2,
                borderRadius: '50%',
                backgroundColor: locked ? '#321410' : justRelaxed ? '#282012' : '#181B24',
                border: locked
                  ? `3.4px solid ${LAB.accent}`
                  : justRelaxed
                  ? `2.8px solid ${LAB.gold}`
                  : `2.2px solid rgba(243,239,231,0.58)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
                zIndex: 5,
              }}
            >
              <Tex
                math={n.tex}
                size={30}
                color={locked ? LAB.accent : justRelaxed ? LAB.gold : LAB.ink}
              />
            </div>

            {/* Live Distance Pill (P=x or T=x) */}
            <div
              style={{
                position: 'absolute',
                left: n.x + n.tagDx - 34,
                top: n.y + n.tagDy - 17,
                width: 68,
                height: 34,
                borderRadius: 8,
                backgroundColor: locked
                  ? 'rgba(229, 75, 48, 0.22)'
                  : justRelaxed
                  ? 'rgba(215, 179, 108, 0.22)'
                  : 'rgba(243, 239, 231, 0.08)',
                border: locked
                  ? `1.5px solid ${LAB.accent}`
                  : justRelaxed
                  ? `1.5px solid ${LAB.gold}`
                  : `1px solid ${LAB.rule}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 6,
              }}
            >
              <Tex
                math={locked ? `P:${distTex}` : distTex}
                size={22}
                color={locked ? LAB.accent : justRelaxed ? LAB.gold : LAB.muted}
              />
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 5. DIJKSTRA PROGRESSIVE LABEL TABLE — S04 (Obsidian Lab)
 * ============================================================================ */

interface TableCellSpec {
  kind: 'p' | 't' | 'relax' | 'dash';
  text?: string;
  oldVal?: string;
  newVal?: string;
}

export const DijkstraTable: React.FC<{
  frame: number;
  timing: DijkstraTiming;
}> = ({ frame, timing }) => {
  const rows: Array<{
    step: string;
    lockTex: string;
    enterF: number;
    cells: TableCellSpec[];
  }> = [
    {
      step: '轮 1',
      lockTex: 'v_1(0)',
      enterF: timing.lock1F,
      cells: [
        { kind: 'p', text: '0' },
        { kind: 't', text: '2' },
        { kind: 't', text: '6' },
        { kind: 't', text: '\\infty' },
        { kind: 't', text: '\\infty' },
      ],
    },
    {
      step: '轮 2',
      lockTex: 'v_2(2)',
      enterF: timing.lock2F,
      cells: [
        { kind: 'dash' },
        { kind: 'p', text: '2' },
        frame >= timing.relax3F
          ? { kind: 'relax', oldVal: '6', newVal: '5' }
          : { kind: 't', text: '6' },
        frame >= timing.relax3F + 75
          ? { kind: 't', text: '9' }
          : { kind: 't', text: '\\infty' },
        { kind: 't', text: '\\infty' },
      ],
    },
    {
      step: '轮 3',
      lockTex: 'v_3(5)',
      enterF: timing.lock3F,
      cells: [
        { kind: 'dash' },
        { kind: 'dash' },
        { kind: 'p', text: '5' },
        frame >= timing.relax4F
          ? { kind: 'relax', oldVal: '9', newVal: '6' }
          : { kind: 't', text: '9' },
        frame >= timing.relax4F + 80
          ? { kind: 't', text: '10' }
          : { kind: 't', text: '\\infty' },
      ],
    },
    {
      step: '轮 4',
      lockTex: 'v_4(6)',
      enterF: timing.lock4F,
      cells: [
        { kind: 'dash' },
        { kind: 'dash' },
        { kind: 'dash' },
        { kind: 'p', text: '6' },
        frame >= timing.relax5F
          ? { kind: 'relax', oldVal: '10', newVal: '8' }
          : { kind: 't', text: '10' },
      ],
    },
    {
      step: '轮 5',
      lockTex: 'v_5(8)',
      enterF: timing.lock5F,
      cells: [
        { kind: 'dash' },
        { kind: 'dash' },
        { kind: 'dash' },
        { kind: 'dash' },
        { kind: 'p', text: '8' },
      ],
    },
  ];

  const colTemplate = '162px repeat(5, minmax(0, 1fr))';

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 14,
        border: `1.5px solid ${LAB.ruleStrong}`,
        backgroundColor: 'rgba(243, 239, 231, 0.03)',
        overflow: 'hidden',
      }}
    >
      {/* Table Header */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: colTemplate,
          height: 52,
          borderBottom: `1.5px solid ${LAB.ruleStrong}`,
          backgroundColor: 'rgba(243, 239, 231, 0.05)',
          alignItems: 'center',
          justifyItems: 'center',
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: LAB.muted }}>
          锁定 P 点
        </span>
        {['v_1', 'v_2', 'v_3', 'v_4', 'v_5'].map((v) => (
          <Tex key={v} math={v} size={28} color={LAB.ink} />
        ))}
      </div>

      {/* Table Rows */}
      {rows.map((r, idx) => {
        const visible = frame >= r.enterF;
        const rowT = visible ? easeOutQuart(prog(frame, r.enterF, 14)) : 0;

        return (
          <div
            key={r.step}
            style={{
              display: 'grid',
              gridTemplateColumns: colTemplate,
              height: 66,
              borderBottom: idx < rows.length - 1 ? `1px solid ${LAB.rule}` : 'none',
              alignItems: 'center',
              justifyItems: 'center',
              opacity: visible ? rowT : 0.14,
              transform: visible ? `translateY(${lerp(8, 0, rowT).toFixed(1)}px)` : undefined,
            }}
          >
            {/* Row Label */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 20, color: LAB.muted }}>{r.step}</span>
              {visible && <Tex math={r.lockTex} size={24} color={LAB.accent} />}
            </div>

            {/* 5 Vertex Cells */}
            {r.cells.map((c, ci) => {
              if (!visible) {
                return (
                  <span key={ci} style={{ fontFamily: FONT_MONO, fontSize: 22, color: LAB.soft }}>
                    ·
                  </span>
                );
              }
              if (c.kind === 'dash') {
                return (
                  <span key={ci} style={{ fontFamily: FONT_MONO, fontSize: 24, color: LAB.soft }}>
                    —
                  </span>
                );
              }
              if (c.kind === 'p') {
                return (
                  <div
                    key={ci}
                    style={{
                      padding: '4px 14px',
                      borderRadius: 8,
                      backgroundColor: 'rgba(229, 75, 48, 0.22)',
                      border: `1.8px solid ${LAB.accent}`,
                    }}
                  >
                    <Tex math={c.text!} size={27} color={LAB.accent} />
                  </div>
                );
              }
              if (c.kind === 'relax') {
                return (
                  <div
                    key={ci}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 8,
                      backgroundColor: 'rgba(215, 179, 108, 0.18)',
                      border: `1.6px solid ${LAB.gold}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <span style={{ textDecoration: 'line-through', opacity: 0.65 }}>
                      <Tex math={c.oldVal!} size={22} color={LAB.muted} />
                    </span>
                    <Tex math={`\\to ${c.newVal!}`} size={27} color={LAB.gold} />
                  </div>
                );
              }
              return <Tex key={ci} math={c.text!} size={27} color={c.text === '\\infty' ? LAB.soft : LAB.ink} />;
            })}
          </div>
        );
      })}
    </div>
  );
};
