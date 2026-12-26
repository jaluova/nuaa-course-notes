import React from 'react';
import { FONT_MONO, FONT_SANS, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import {
  anticipatePop,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import { HandOval } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. CORE 4x4 BIPARTITE GRAPH COMPONENT (Reusable across S01, S03, S04, S05)
 * ============================================================================ */

export type BipartiteNodeId = 'x1' | 'x2' | 'x3' | 'x4' | 'y1' | 'y2' | 'y3' | 'y4';

export interface BipartiteEdgeSpec {
  id: string;
  u: BipartiteNodeId;
  v: BipartiteNodeId;
  /** Whether initially in M */
  inM: boolean;
  /** Frame when base edge draws in */
  drawStartF?: number;
  /** Frame when matching thickness pops in */
  matchStartF?: number;
  /** Directional highlight along augmenting path */
  pathStep?: {
    from: BipartiteNodeId;
    to: BipartiteNodeId;
    startF: number;
    durF?: number;
    hideAfterF?: number;
    stepNum: number;
    /** true if traversing an M edge (backward), false if traversing non-M edge (forward) */
    isReturnM: boolean;
  };
  /** Symmetric difference flip animation */
  flip?: {
    startF: number;
    durF?: number;
    /** true -> becomes matching edge; false -> removed from matching */
    toMatched: boolean;
  };
  /** Highlight edge as preserved (outside P) */
  keepHighlightF?: number;
  /** Dim non-participating edges when focusing on augmenting path */
  dimAfterF?: number;
}

export interface BipartiteNodeSpec {
  id: BipartiteNodeId;
  labelTex: string;
  /** Optional circle-highlight as unsaturated */
  ovalStartF?: number;
  /** Optional external side annotation (outside left/right columns, zero overlap) */
  sideNote?: string;
  sideNoteTex?: string;
  sideColor?: string;
  sideStartF?: number;
  /** Tone override after a given frame */
  accentAfterF?: number;
  goldAfterF?: number;
  popAtF?: number;
}

export const CORE_4X4_EDGES: Array<{ id: string; u: BipartiteNodeId; v: BipartiteNodeId; inM: boolean }> = [
  // Matching M (3 edges)
  { id: 'x1-y1', u: 'x1', v: 'y1', inM: true },
  { id: 'x2-y2', u: 'x2', v: 'y2', inM: true },
  { id: 'x3-y3', u: 'x3', v: 'y3', inM: true },
  // Non-matching edges (5 edges)
  { id: 'x4-y1', u: 'x4', v: 'y1', inM: false },
  { id: 'x1-y3', u: 'x1', v: 'y3', inM: false },
  { id: 'x3-y4', u: 'x3', v: 'y4', inM: false },
  { id: 'x2-y1', u: 'x2', v: 'y1', inM: false },
  { id: 'x3-y2', u: 'x3', v: 'y2', inM: false },
];

export const Bipartite4x4Graph: React.FC<{
  surface: SurfaceName;
  frame: number;
  width?: number;
  height?: number;
  leftX?: number;
  rightX?: number;
  rowYs?: [number, number, number, number];
  nodeRadius?: number;
  labelSize?: number;
  edges: BipartiteEdgeSpec[];
  nodes: BipartiteNodeSpec[];
  leftHeaderTex?: string;
  leftHeaderSub?: string;
  rightHeaderTex?: string;
  rightHeaderSub?: string;
  enterStartF?: number;
  style?: React.CSSProperties;
}> = ({
  surface,
  frame,
  width = 928,
  height = 510,
  leftX = 240,
  rightX = 688,
  rowYs = [96, 212, 328, 444],
  nodeRadius = 34,
  labelSize = 34,
  edges,
  nodes,
  leftHeaderTex,
  leftHeaderSub,
  rightHeaderTex,
  rightHeaderSub,
  enterStartF = 0,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const gold = isPaper ? '#9E6E1E' : LAB.gold;

  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));

  const posMap: Record<BipartiteNodeId, { x: number; y: number }> = {
    x1: { x: leftX, y: rowYs[0] },
    x2: { x: leftX, y: rowYs[1] },
    x3: { x: leftX, y: rowYs[2] },
    x4: { x: leftX, y: rowYs[3] },
    y1: { x: rightX, y: rowYs[0] },
    y2: { x: rightX, y: rowYs[1] },
    y3: { x: rightX, y: rowYs[2] },
    y4: { x: rightX, y: rowYs[3] },
  };

  const thinStroke = isPaper ? 'rgba(23, 23, 23, 0.30)' : 'rgba(243, 239, 231, 0.30)';
  const dimStroke = isPaper ? 'rgba(23, 23, 23, 0.13)' : 'rgba(243, 239, 231, 0.13)';

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        opacity: baseIn,
        transform: `translateY(${lerp(16, 0, baseIn).toFixed(1)}px)`,
        ...style,
      }}
    >
      {/* Column Headers */}
      {(leftHeaderTex || leftHeaderSub) && (
        <div
          style={{
            position: 'absolute',
            left: leftX - 110,
            top: 4,
            width: 220,
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          {leftHeaderTex && <Tex math={leftHeaderTex} size={30} color={ink} />}
          {leftHeaderSub && (
            <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 600, color: muted }}>
              {leftHeaderSub}
            </span>
          )}
        </div>
      )}
      {(rightHeaderTex || rightHeaderSub) && (
        <div
          style={{
            position: 'absolute',
            left: rightX - 110,
            top: 4,
            width: 220,
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          {rightHeaderTex && <Tex math={rightHeaderTex} size={30} color={ink} />}
          {rightHeaderSub && (
            <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 600, color: muted }}>
              {rightHeaderSub}
            </span>
          )}
        </div>
      )}

      {/* Layer 1: SVG Edges */}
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
        {edges.map((e) => {
          const p1 = posMap[e.u];
          const p2 = posMap[e.v];
          const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          const drawT =
            e.drawStartF !== undefined ? easeOutCubic(prog(frame, e.drawStartF, 18)) : 1;
          if (drawT <= 0.01) return null;

          const dimT = e.dimAfterF !== undefined ? easeOutCubic(prog(frame, e.dimAfterF, 16)) : 0;

          // Determine current matching strength [0..1]
          let matchStrength = e.inM
            ? e.matchStartF !== undefined
              ? easeOutCubic(prog(frame, e.matchStartF, 16))
              : 1
            : 0;

          if (e.flip) {
            const ft = easeInOutCubic(prog(frame, e.flip.startF, e.flip.durF ?? 22));
            matchStrength = e.flip.toMatched ? lerp(matchStrength, 1, ft) : lerp(matchStrength, 0, ft);
          }

          const keepT =
            e.keepHighlightF !== undefined ? easeOutCubic(prog(frame, e.keepHighlightF, 18)) : 0;

          // Base thin structural line
          const baseColor = dimT > 0.5 ? dimStroke : thinStroke;
          const baseSw = lerp(2.8, 2.0, dimT);

          // Path directional trace
          const ps = e.pathStep;
          const pFrom = ps ? posMap[ps.from] : p1;
          const pTo = ps ? posMap[ps.to] : p2;
          const pathT = ps ? easeOutCubic(prog(frame, ps.startF, ps.durF ?? 28)) : 0;
          const pathFadeOut =
            ps?.hideAfterF !== undefined
              ? 1 - easeOutCubic(prog(frame, ps.hideAfterF, 14))
              : 1;

          // Compute bead / arrow position along path edge (stopping outside nodeRadius)
          const dx = pTo.x - pFrom.x;
          const dy = pTo.y - pFrom.y;
          const dLen = Math.hypot(dx, dy) || 1;
          const ux = dx / dLen;
          const uy = dy / dLen;

          const arrowFrac = lerp(0.18, 0.82, pathT);
          const ax = pFrom.x + dx * arrowFrac;
          const ay = pFrom.y + dy * arrowFrac;
          const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

          // Badge position (placed cleanly in open whitespace away from crossings)
          const badgeFrac = ps?.stepNum === 1 ? 0.76 : ps?.stepNum === 2 ? 0.52 : ps?.stepNum === 3 ? 0.72 : ps?.stepNum === 4 ? 0.52 : 0.72;
          const bx = pFrom.x + dx * badgeFrac;
          const by = pFrom.y + dy * badgeFrac - (ps?.isReturnM ? 18 : 0);

          const pathColor = ps?.isReturnM ? accent : gold;

          return (
            <g key={e.id}>
              {/* Thin structural edge */}
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={baseColor}
                strokeWidth={baseSw}
                strokeLinecap="round"
                strokeDasharray={
                  e.flip && !e.flip.toMatched && frame >= e.flip.startF + 10
                    ? '7 7'
                    : drawT < 0.999
                    ? `${len}`
                    : undefined
                }
                strokeDashoffset={drawT < 0.999 ? len * (1 - drawT) : undefined}
              />

              {/* Thick matching overlay edge */}
              {matchStrength > 0.02 && (
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={keepT > 0.05 && !isPaper ? LAB.gold : accent}
                  strokeWidth={lerp(2.8, 6.8, matchStrength)}
                  strokeLinecap="round"
                  opacity={clamp01(matchStrength * (dimT > 0 && !ps ? lerp(1, 0.35, dimT) : 1))}
                />
              )}

              {/* Directional Augmenting Path Trace Overlay */}
              {ps && pathT > 0.01 && pathFadeOut > 0.01 && (
                <g opacity={pathFadeOut}>
                  <line
                    x1={pFrom.x + ux * (nodeRadius + 2)}
                    y1={pFrom.y + uy * (nodeRadius + 2)}
                    x2={pTo.x - ux * (nodeRadius + 2)}
                    y2={pTo.y - uy * (nodeRadius + 2)}
                    stroke={pathColor}
                    strokeWidth={ps.isReturnM ? 7.5 : 5.5}
                    strokeLinecap="round"
                    strokeDasharray={ps.isReturnM ? `${dLen}` : '12 8'}
                    strokeDashoffset={ps.isReturnM ? dLen * (1 - pathT) : undefined}
                    opacity={ps.isReturnM ? 0.96 : clamp01(pathT * 1.4)}
                  />
                  {/* Directional chevron arrow */}
                  <g transform={`translate(${ax.toFixed(1)}, ${ay.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`}>
                    <polygon
                      points="-11,-8 7,0 -11,8 -6,0"
                      fill={pathColor}
                      opacity={clamp01(pathT * 1.6)}
                    />
                  </g>
                  {/* Step circle badge */}
                  <g opacity={clamp01((pathT - 0.2) * 2.2)}>
                    <circle
                      cx={bx}
                      cy={by}
                      r={14}
                      fill={isPaper ? PAPER.card : '#161820'}
                      stroke={pathColor}
                      strokeWidth={2.4}
                    />
                    <text
                      x={bx}
                      y={by + 5}
                      textAnchor="middle"
                      fontFamily={FONT_MONO}
                      fontSize={16}
                      fontWeight={700}
                      fill={pathColor}
                    >
                      {ps.stepNum}
                    </text>
                  </g>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Layer 2: Solid Circular Node Medallions + External Annotations */}
      {nodes.map((n) => {
        const pos = posMap[n.id];
        const isLeft = n.id.startsWith('x');
        const isAccent = n.accentAfterF !== undefined && frame >= n.accentAfterF;
        const isGold = n.goldAfterF !== undefined && frame >= n.goldAfterF;
        const pop =
          n.popAtF !== undefined
            ? anticipatePop(frame, n.popAtF, 14, {
                alreadyVisible: true,
                dipScale: 0.93,
                overshootScale: 1.1,
                crouchY: 2,
              })
            : { scale: 1, y: 0, opacity: 1 };

        const fill = isAccent
          ? isPaper
            ? '#FCEAE5'
            : '#2D1410'
          : isGold
          ? isPaper
            ? '#F7EFE0'
            : '#221C11'
          : isPaper
          ? PAPER.card
          : '#161820';

        const borderColor = isAccent
          ? accent
          : isGold
          ? gold
          : isPaper
          ? 'rgba(23,23,23,0.68)'
          : 'rgba(243,239,231,0.58)';

        const textColor = isAccent ? accent : isGold ? gold : ink;

        const sideT =
          n.sideStartF !== undefined
            ? easeOutCubic(prog(frame, n.sideStartF, 14))
            : n.sideNote || n.sideNoteTex
            ? 1
            : 0;

        return (
          <React.Fragment key={n.id}>
            <div
              style={{
                position: 'absolute',
                left: pos.x - nodeRadius,
                top: pos.y - nodeRadius,
                width: nodeRadius * 2,
                height: nodeRadius * 2,
                borderRadius: '50%',
                backgroundColor: fill,
                border: `${isAccent || isGold ? 3.2 : 2.4}px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
                zIndex: 3,
                transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
              }}
            >
              <Tex math={n.labelTex} size={labelSize} color={textColor} />
            </div>

            {n.ovalStartF !== undefined && frame >= n.ovalStartF && (
              <div
                style={{
                  position: 'absolute',
                  left: pos.x - nodeRadius - 14,
                  top: pos.y - nodeRadius - 12,
                  zIndex: 4,
                  pointerEvents: 'none',
                }}
              >
                <HandOval
                  width={(nodeRadius + 14) * 2}
                  height={(nodeRadius + 12) * 2}
                  frame={frame}
                  startF={n.ovalStartF}
                  durF={18}
                  color={accent}
                  strokeWidth={4.2}
                />
              </div>
            )}

            {(n.sideNote || n.sideNoteTex) && sideT > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  left: isLeft ? pos.x - nodeRadius - 196 : pos.x + nodeRadius + 20,
                  top: pos.y - 20,
                  width: 176,
                  display: 'flex',
                  justifyContent: isLeft ? 'flex-end' : 'flex-start',
                  alignItems: 'center',
                  fontFamily: FONT_SANS,
                  fontSize: 25,
                  fontWeight: 700,
                  color: n.sideColor ?? muted,
                  whiteSpace: 'nowrap',
                  opacity: sideT,
                  transform: `translateX(${lerp(isLeft ? 10 : -10, 0, sideT).toFixed(1)}px)`,
                  zIndex: 4,
                }}
              >
                {n.sideNoteTex ? (
                  <Tex math={n.sideNoteTex} size={28} color={n.sideColor ?? accent} />
                ) : (
                  n.sideNote
                )}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 2. TWO-COLORING GRAPH CARDS FOR SCENE 02 (Obsidian Lab: Graph A vs Graph B)
 * ============================================================================ */

export interface ColorGraphNode {
  id: string;
  x: number;
  y: number;
  labelTex: string;
  color: 'gold' | 'accent';
  colorStartF: number;
  /** Optional conflict pulse for odd cycle vertex */
  conflictStartF?: number;
}

export interface ColorGraphEdge {
  from: string;
  to: string;
  /** Highlight as odd cycle edge */
  oddCycleStartF?: number;
  /** Conflict edge */
  isConflictEdge?: boolean;
}

export const TwoColorMiniGraph: React.FC<{
  frame: number;
  width: number;
  height: number;
  nodes: ColorGraphNode[];
  edges: ColorGraphEdge[];
  nodeRadius?: number;
  drawStartF?: number;
  conflictOval?: { x: number; y: number; w: number; h: number; startF: number };
}> = ({
  frame,
  width,
  height,
  nodes,
  edges,
  nodeRadius = 28,
  drawStartF = 0,
  conflictOval,
}) => {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const baseT = easeOutCubic(prog(frame, drawStartF, 18));

  return (
    <div style={{ position: 'relative', width, height, opacity: baseT }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0, overflow: 'visible', zIndex: 1 }}
      >
        {edges.map((e, idx) => {
          const a = nodeMap.get(e.from);
          const b = nodeMap.get(e.to);
          if (!a || !b) return null;
          const oddT =
            e.oddCycleStartF !== undefined
              ? easeOutCubic(prog(frame, e.oddCycleStartF, 16))
              : 0;
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          return (
            <g key={`${e.from}-${e.to}-${idx}`}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="rgba(243,239,231,0.34)"
                strokeWidth={3}
                strokeLinecap="round"
              />
              {oddT > 0.01 && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={LAB.accent}
                  strokeWidth={e.isConflictEdge ? 6.5 : 5.5}
                  strokeLinecap="round"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - oddT)}
                />
              )}
            </g>
          );
        })}
      </svg>

      {conflictOval && frame >= conflictOval.startF && (
        <div
          style={{
            position: 'absolute',
            left: conflictOval.x,
            top: conflictOval.y,
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <HandOval
            width={conflictOval.w}
            height={conflictOval.h}
            frame={frame}
            startF={conflictOval.startF}
            durF={20}
            color={LAB.accent}
            strokeWidth={4.2}
          />
        </div>
      )}

      {nodes.map((n) => {
        const colored = frame >= n.colorStartF;
        const pop = colored
          ? anticipatePop(frame, n.colorStartF, 14, {
              alreadyVisible: true,
              dipScale: 0.92,
              overshootScale: 1.12,
              crouchY: 2,
            })
          : { scale: 1, y: 0 };
        const isConflict = n.conflictStartF !== undefined && frame >= n.conflictStartF;
        const cHex = n.color === 'gold' ? LAB.gold : LAB.accent;
        const fill = !colored
          ? '#181A22'
          : isConflict
          ? '#3D1510'
          : n.color === 'gold'
          ? '#2A2212'
          : '#311510';
        const border = !colored ? 'rgba(243,239,231,0.45)' : isConflict ? LAB.accent : cHex;

        return (
          <div
            key={n.id}
            style={{
              position: 'absolute',
              left: n.x - nodeRadius,
              top: n.y - nodeRadius,
              width: nodeRadius * 2,
              height: nodeRadius * 2,
              borderRadius: '50%',
              backgroundColor: fill,
              border: `${colored ? 3.4 : 2.2}px solid ${border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              zIndex: 3,
              transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
            }}
          >
            <Tex math={n.labelTex} size={28} color={colored ? cHex : LAB.ink} />
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 3. HALL VIOLATION COUNTEREXAMPLE GRAPH (Scene 05: 3 people -> only 2 jobs)
 * ============================================================================ */

export const HallCounterexampleGraph: React.FC<{
  frame: number;
  revealF: number;
  highlightFailF: number;
}> = ({ frame, revealF, highlightFailF }) => {
  const enterT = easeOutQuart(prog(frame, revealF, 18));
  const failT = easeOutCubic(prog(frame, highlightFailF, 18));
  if (enterT <= 0.01) return null;

  const w = 510;
  const h = 304;
  const lx = 135;
  const rx = 375;
  const ys = [46, 114, 182, 250];
  const r = 24;

  const leftNodes = ['x_1', 'x_2', 'x_3', 'x_4'];
  const rightNodes = ['y_1', 'y_2', 'y_3', 'y_4'];

  const failEdges: Array<[number, number]> = [
    [0, 0], [0, 1],
    [1, 0], [1, 1],
    [2, 0], [2, 1],
  ];
  const otherEdges: Array<[number, number]> = [
    [3, 2], [3, 3],
  ];

  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        opacity: enterT,
        transform: `translateY(${lerp(14, 0, enterT).toFixed(1)}px)`,
      }}
    >
      {/* Dashed zone box around A = {x1, x2, x3} */}
      {failT > 0.01 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: lx - 40,
              top: ys[0] - 32,
              width: 80,
              height: ys[2] - ys[0] + 64,
              borderRadius: 16,
              border: `2.5px dashed ${PAPER.accent}`,
              backgroundColor: 'rgba(217, 68, 41, 0.08)',
              opacity: failT,
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 4,
              top: ys[1] - 20,
              width: 84,
              textAlign: 'right',
              opacity: failT,
            }}
          >
            <Tex math="A" size={30} color={PAPER.accent} />
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: PAPER.accent }}>
              3 人
            </div>
          </div>

          {/* Dashed zone box around N(A) = {y1, y2} */}
          <div
            style={{
              position: 'absolute',
              left: rx - 40,
              top: ys[0] - 32,
              width: 80,
              height: ys[1] - ys[0] + 64,
              borderRadius: 16,
              border: `2.5px dashed ${PAPER.accent}`,
              backgroundColor: 'rgba(217, 68, 41, 0.08)',
              opacity: failT,
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: rx + 48,
              top: (ys[0] + ys[1]) / 2 - 24,
              opacity: failT,
            }}
          >
            <Tex math="N(A)" size={26} color={PAPER.accent} />
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: PAPER.accent }}>
              仅 2 岗
            </div>
          </div>
        </>
      )}

      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
        {otherEdges.map(([i, j], k) => (
          <line
            key={`o-${k}`}
            x1={lx}
            y1={ys[i]}
            x2={rx}
            y2={ys[j]}
            stroke="rgba(23,23,23,0.18)"
            strokeWidth={2.2}
          />
        ))}
        {failEdges.map(([i, j], k) => (
          <line
            key={`f-${k}`}
            x1={lx}
            y1={ys[i]}
            x2={rx}
            y2={ys[j]}
            stroke={failT > 0.2 ? PAPER.accent : 'rgba(23,23,23,0.34)'}
            strokeWidth={lerp(2.4, 3.4, failT)}
            opacity={lerp(0.65, 0.9, failT)}
          />
        ))}
      </svg>

      {leftNodes.map((tex, i) => {
        const hl = failT > 0.2 && i < 3;
        return (
          <div
            key={tex}
            style={{
              position: 'absolute',
              left: lx - r,
              top: ys[i] - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              backgroundColor: hl ? '#FCEAE5' : PAPER.card,
              border: `${hl ? 2.8 : 2}px solid ${hl ? PAPER.accent : 'rgba(23,23,23,0.55)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
            }}
          >
            <Tex math={tex} size={23} color={hl ? PAPER.accent : PAPER.ink} />
          </div>
        );
      })}
      {rightNodes.map((tex, j) => {
        const hl = failT > 0.2 && j < 2;
        return (
          <div
            key={tex}
            style={{
              position: 'absolute',
              left: rx - r,
              top: ys[j] - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              backgroundColor: hl ? '#FCEAE5' : PAPER.card,
              border: `${hl ? 2.8 : 2}px solid ${hl ? PAPER.accent : 'rgba(23,23,23,0.45)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
            }}
          >
            <Tex math={tex} size={23} color={hl ? PAPER.accent : PAPER.ink} />
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 4. QUIZ 1 INLINE MINI GRAPH (4-cycle a-b-c-d-a + diagonal a-c + pendant c-e)
 * ============================================================================ */

export const Quiz1MiniGraph: React.FC = () => {
  const nodes: Array<{ id: string; x: number; y: number; tex: string }> = [
    { id: 'a', x: 38, y: 34, tex: 'a' },
    { id: 'b', x: 138, y: 34, tex: 'b' },
    { id: 'c', x: 138, y: 120, tex: 'c' },
    { id: 'd', x: 38, y: 120, tex: 'd' },
    { id: 'e', x: 222, y: 120, tex: 'e' },
  ];
  const map = new Map(nodes.map((n) => [n.id, n]));
  const edges: Array<[string, string]> = [
    ['a', 'b'],
    ['b', 'c'],
    ['c', 'd'],
    ['d', 'a'],
    ['a', 'c'],
    ['c', 'e'],
  ];

  return (
    <div style={{ position: 'relative', width: 256, height: 156, flexShrink: 0 }}>
      <svg width={256} height={156} viewBox="0 0 256 156" style={{ position: 'absolute', inset: 0 }}>
        {edges.map(([u, v], i) => {
          const a = map.get(u)!;
          const b = map.get(v)!;
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="rgba(23,23,23,0.65)"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      {nodes.map((n) => (
        <div
          key={n.id}
          style={{
            position: 'absolute',
            left: n.x - 19,
            top: n.y - 19,
            width: 38,
            height: 38,
            borderRadius: '50%',
            backgroundColor: PAPER.card,
            border: '2.2px solid rgba(23,23,23,0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Tex math={n.tex} size={22} color={PAPER.ink} />
        </div>
      ))}
    </div>
  );
};
