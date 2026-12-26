import React from 'react';
import { Tex } from '../ep01/MathPrimitives';
import { FONT_MONO, FONT_SANS, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';

export type CellCoord = [number, number];

const hasCoord = (list: CellCoord[] | undefined, r: number, c: number): boolean =>
  Boolean(list && list.some(([rr, cc]) => rr === r && cc === c));

/* ============================================================================
 * 1. BOOL MATRIX 3x3 — Clean Editorial Bracketed 0-1 Matrix
 * ============================================================================ */

export interface BoolMatrix3x3Props {
  surface: SurfaceName;
  frame: number;
  matrix: number[][];
  labels?: [string, string, string];
  titleTex?: string;
  cellSize?: number;
  enterF?: number;
  highlightRow?: number;
  highlightCol?: number;
  highlightDiag?: boolean;
  accentCells?: CellCoord[];
  goldCells?: CellCoord[];
  dashedCells?: CellCoord[];
  /** Optional per-cell reveal frame; cells before their reveal frame render as muted dot. */
  cellRevealFrames?: number[][];
  style?: React.CSSProperties;
}

export const BoolMatrix3x3: React.FC<BoolMatrix3x3Props> = ({
  surface,
  frame,
  matrix,
  labels = ['1', '2', '3'],
  titleTex,
  cellSize = 62,
  enterF = 0,
  highlightRow,
  highlightCol,
  highlightDiag = false,
  accentCells,
  goldCells,
  dashedCells,
  cellRevealFrames,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const soft = isPaper ? PAPER.soft : LAB.soft;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const gold = isPaper ? PAPER.ink : LAB.gold;
  const rule = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;

  const t = easeOutQuart(prog(frame, enterF, 16));
  const gap = Math.max(6, Math.round(cellSize * 0.12));
  const gridDim = cellSize * 3 + gap * 2;
  const bracketPad = 14;
  const bracketH = gridDim + 16;
  const numSize = Math.round(cellSize * 0.52);

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: t,
        transform: `translateY(${lerp(12, 0, t).toFixed(1)}px)`,
        ...style,
      }}
    >
      {titleTex && (
        <div style={{ marginBottom: 14 }}>
          <Tex math={titleTex} size={34} color={ink} />
        </div>
      )}

      {/* Column index labels */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(3, ${cellSize}px)`,
          gap,
          marginLeft: 26 + bracketPad,
          marginRight: bracketPad,
          marginBottom: 8,
        }}
      >
        {labels.map((lb, ci) => (
          <div
            key={`col-${lb}`}
            style={{
              textAlign: 'center',
              fontFamily: FONT_MONO,
              fontSize: 20,
              fontWeight: highlightCol === ci ? 700 : 500,
              color: highlightCol === ci ? accent : soft,
            }}
          >
            {lb}
          </div>
        ))}
      </div>

      {/* Row labels + Bracketed Grid */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {/* Row index labels */}
        <div
          style={{
            width: 26,
            display: 'grid',
            gridTemplateRows: `repeat(3, ${cellSize}px)`,
            gap,
            alignItems: 'center',
            marginRight: 4,
          }}
        >
          {labels.map((lb, ri) => (
            <div
              key={`row-${lb}`}
              style={{
                textAlign: 'right',
                paddingRight: 4,
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: highlightRow === ri ? 700 : 500,
                color: highlightRow === ri ? accent : soft,
              }}
            >
              {lb}
            </div>
          ))}
        </div>

        {/* Left mathematical bracket */}
        <svg width={bracketPad} height={bracketH} viewBox={`0 0 ${bracketPad} ${bracketH}`}>
          <path
            d={`M ${bracketPad - 2} 2 L 3 2 L 3 ${bracketH - 2} L ${bracketPad - 2} ${bracketH - 2}`}
            fill="none"
            stroke={ink}
            strokeWidth={2.6}
            strokeLinecap="square"
          />
        </svg>

        {/* 3x3 Cells */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(3, ${cellSize}px)`,
            gridTemplateRows: `repeat(3, ${cellSize}px)`,
            gap,
            padding: '0 4px',
          }}
        >
          {matrix.map((row, ri) =>
            row.map((val, ci) => {
              const revF = cellRevealFrames ? cellRevealFrames[ri][ci] : -999;
              const revealed = frame >= revF;
              const pop =
                cellRevealFrames && revF > 0
                  ? anticipatePop(frame, revF, 12, {
                      alreadyVisible: true,
                      dipScale: 0.92,
                      overshootScale: 1.09,
                      crouchY: 2,
                    })
                  : { scale: 1, y: 0 };

              const isAccent = hasCoord(accentCells, ri, ci);
              const isGold = hasCoord(goldCells, ri, ci);
              const isDashed = hasCoord(dashedCells, ri, ci);
              const inRow = highlightRow === ri;
              const inCol = highlightCol === ci;
              const inDiag = highlightDiag && ri === ci;

              let bg = 'transparent';
              let border = `1px solid ${isPaper ? 'rgba(23,23,23,0.08)' : 'rgba(243,239,231,0.08)'}`;
              let txtColor: string = val === 1 ? ink : muted;

              if (inRow || inCol) {
                bg = isPaper ? 'rgba(217, 68, 41, 0.08)' : 'rgba(229, 75, 48, 0.14)';
                border = `1.5px solid ${isPaper ? 'rgba(217, 68, 41, 0.34)' : 'rgba(229, 75, 48, 0.42)'}`;
              }
              if (inDiag) {
                bg = isPaper ? 'rgba(244, 226, 166, 0.52)' : 'rgba(215, 179, 108, 0.16)';
                border = `1.5px solid ${isPaper ? 'rgba(23, 23, 23, 0.28)' : 'rgba(215, 179, 108, 0.48)'}`;
              }
              if (isGold) {
                bg = isPaper ? 'rgba(244, 226, 166, 0.58)' : 'rgba(215, 179, 108, 0.22)';
                border = `2px solid ${gold}`;
                txtColor = gold;
              }
              if (isAccent) {
                bg = isPaper ? 'rgba(217, 68, 41, 0.14)' : 'rgba(229, 75, 48, 0.22)';
                border = `2px solid ${accent}`;
                txtColor = accent;
              }
              if (isDashed) {
                bg = isPaper ? 'rgba(217, 68, 41, 0.08)' : 'rgba(229, 75, 48, 0.14)';
                border = `2px dashed ${accent}`;
                txtColor = accent;
              }
              if (!revealed) {
                txtColor = soft;
              } else if (val === 0 && !isAccent && !isDashed) {
                txtColor = soft;
              }

              return (
                <div
                  key={`${ri}-${ci}`}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    borderRadius: 8,
                    backgroundColor: bg,
                    border,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_MONO,
                    fontSize: numSize,
                    fontWeight: revealed && (val === 1 || isAccent || isDashed) ? 700 : 500,
                    color: txtColor,
                    opacity: !revealed ? 0.32 : val === 0 && !isAccent && !isDashed && !inDiag ? 0.52 : 1,
                    transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
                    boxSizing: 'border-box',
                  }}
                >
                  {revealed ? val : '·'}
                </div>
              );
            })
          )}
        </div>

        {/* Right mathematical bracket */}
        <svg width={bracketPad} height={bracketH} viewBox={`0 0 ${bracketPad} ${bracketH}`}>
          <path
            d={`M 2 2 L ${bracketPad - 3} 2 L ${bracketPad - 3} ${bracketH - 2} L 2 ${bracketH - 2}`}
            fill="none"
            stroke={ink}
            strokeWidth={2.6}
            strokeLinecap="square"
          />
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. DIGRAPH 3 — Minimalist 3-Node Directed Graph SVG (Triangle or Line)
 * ============================================================================ */

export interface DigraphEdge {
  from: number; // 0, 1, 2
  to: number;   // 0, 1, 2
  kind?: 'base' | 'accent' | 'gold' | 'missing';
  revealF?: number;
}

export interface Digraph3Props {
  surface: SurfaceName;
  frame: number;
  nodes: [string, string, string];
  edges: DigraphEdge[];
  layout?: 'triangle' | 'line';
  width?: number;
  height?: number;
  nodeRadius?: number;
  accentNodes?: number[];
  idPrefix: string;
  style?: React.CSSProperties;
}

export const Digraph3: React.FC<Digraph3Props> = ({
  surface,
  frame,
  nodes,
  edges,
  layout = 'triangle',
  width = 360,
  height = 290,
  nodeRadius = 26,
  accentNodes = [],
  idPrefix,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const bgFill = isPaper ? PAPER.card : LAB.bgSurface;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const gold = isPaper ? PAPER.ink : LAB.gold;

  const pts: Array<{ x: number; y: number; loopAngle: number }> =
    layout === 'line'
      ? [
          { x: width * 0.16, y: height * 0.56, loopAngle: -Math.PI / 2 },
          { x: width * 0.5, y: height * 0.56, loopAngle: -Math.PI / 2 },
          { x: width * 0.84, y: height * 0.56, loopAngle: -Math.PI / 2 },
        ]
      : [
          { x: width * 0.22, y: height * 0.74, loopAngle: (Math.PI * 3) / 4 },
          { x: width * 0.5, y: height * 0.24, loopAngle: -Math.PI / 2 },
          { x: width * 0.78, y: height * 0.74, loopAngle: Math.PI / 4 },
        ];

  const hasReverse = (u: number, v: number) =>
    edges.some((e) => e.from === v && e.to === u && (e.revealF === undefined || frame >= e.revealF));

  const colorOf = (kind: DigraphEdge['kind']) => {
    if (kind === 'accent' || kind === 'missing') return accent;
    if (kind === 'gold') return gold;
    return ink;
  };

  const markerId = (kind: DigraphEdge['kind']) => {
    if (kind === 'accent' || kind === 'missing') return `${idPrefix}-arr-acc`;
    if (kind === 'gold') return `${idPrefix}-arr-gold`;
    return `${idPrefix}-arr-ink`;
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: 'visible', display: 'block', ...style }}
    >
      <defs>
        {[
          { id: `${idPrefix}-arr-ink`, fill: ink },
          { id: `${idPrefix}-arr-acc`, fill: accent },
          { id: `${idPrefix}-arr-gold`, fill: gold },
        ].map((m) => (
          <marker
            key={m.id}
            id={m.id}
            viewBox="0 0 12 12"
            refX="9.5"
            refY="6"
            markerWidth="7.5"
            markerHeight="7.5"
            orient="auto"
          >
            <path d="M 1 1.5 L 10.5 6 L 1 10.5 L 3.2 6 Z" fill={m.fill} />
          </marker>
        ))}
      </defs>

      {/* Directed Edges */}
      {edges.map((e, idx) => {
        const rf = e.revealF ?? -999;
        const t = easeOutCubic(prog(frame, rf, 14));
        if (t <= 0.01) return null;

        const stroke = colorOf(e.kind);
        const isMissing = e.kind === 'missing';
        const sw = e.kind === 'accent' || isMissing ? 3.4 : e.kind === 'gold' ? 3.0 : 2.6;

        // Self-loop
        if (e.from === e.to) {
          const p = pts[e.from];
          const ang = p.loopAngle;
          const spread = 0.52;
          const r = nodeRadius + 2;
          const sx = p.x + Math.cos(ang - spread) * r;
          const sy = p.y + Math.sin(ang - spread) * r;
          const ex = p.x + Math.cos(ang + spread) * (r + 3);
          const ey = p.y + Math.sin(ang + spread) * (r + 3);
          const loopDist = nodeRadius * 2.15;
          const c1x = p.x + Math.cos(ang - 0.72) * loopDist;
          const c1y = p.y + Math.sin(ang - 0.72) * loopDist;
          const c2x = p.x + Math.cos(ang + 0.72) * loopDist;
          const c2y = p.y + Math.sin(ang + 0.72) * loopDist;
          const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
          const approxLen = 130;
          return (
            <path
              key={`edge-${idx}-${e.from}-${e.to}`}
              d={d}
              fill="none"
              stroke={stroke}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeDasharray={isMissing ? '7 6' : approxLen}
              strokeDashoffset={isMissing ? 0 : approxLen * (1 - t)}
              opacity={isMissing ? t * 0.92 : t}
              markerEnd={`url(#${markerId(e.kind)})`}
            />
          );
        }

        // Directed edge u -> v
        const a = pts[e.from];
        const b = pts[e.to];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        // Normal perpendicular
        const nx = -uy;
        const ny = ux;

        const isBidirectional = hasReverse(e.from, e.to);
        const isLongArcLine = layout === 'line' && Math.abs(e.from - e.to) === 2;

        let curveMag = 0;
        if (isLongArcLine) {
          // Arc nicely below or above the middle node b
          curveMag = e.from < e.to ? -height * 0.42 : height * 0.42;
        } else if (isBidirectional) {
          curveMag = 22;
        }

        // Compute control point & trimmed endpoints along tangent
        const midX = (a.x + b.x) * 0.5 + nx * curveMag;
        const midY = (a.y + b.y) * 0.5 + ny * curveMag;

        const t1x = midX - a.x;
        const t1y = midY - a.y;
        const t1Len = Math.hypot(t1x, t1y) || 1;
        const sx = a.x + (t1x / t1Len) * (nodeRadius + 3);
        const sy = a.y + (t1y / t1Len) * (nodeRadius + 3);

        const t2x = midX - b.x;
        const t2y = midY - b.y;
        const t2Len = Math.hypot(t2x, t2y) || 1;
        const ex = b.x + (t2x / t2Len) * (nodeRadius + 6);
        const ey = b.y + (t2y / t2Len) * (nodeRadius + 6);

        const d =
          Math.abs(curveMag) < 1
            ? `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`
            : `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        const approxLen = dist + Math.abs(curveMag) * 1.4 + 20;

        return (
          <path
            key={`edge-${idx}-${e.from}-${e.to}`}
            d={d}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={isMissing ? '8 6' : approxLen}
            strokeDashoffset={isMissing ? 0 : approxLen * (1 - t)}
            opacity={isMissing ? t * 0.92 : t}
            markerEnd={`url(#${markerId(e.kind)})`}
          />
        );
      })}

      {/* Nodes */}
      {nodes.map((label, ni) => {
        const p = pts[ni];
        const isAcc = accentNodes.includes(ni);
        return (
          <g key={`node-${ni}-${label}`}>
            <circle
              cx={p.x}
              cy={p.y}
              r={nodeRadius}
              fill={isAcc ? (isPaper ? 'rgba(217,68,41,0.12)' : 'rgba(229,75,48,0.20)') : bgFill}
              stroke={isAcc ? accent : ink}
              strokeWidth={isAcc ? 3.2 : 2.4}
            />
            <text
              x={p.x}
              y={p.y + 1}
              textAnchor="middle"
              dominantBaseline="central"
              style={{
                fontFamily: FONT_MONO,
                fontSize: Math.round(nodeRadius * 1.05),
                fontWeight: 700,
                fill: isAcc ? accent : ink,
              }}
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ============================================================================
 * 3. MINIMALIST PROPERTY CHECK ROW (for Scene 03 Five Properties)
 * ============================================================================ */

export const PropCheckRow: React.FC<{
  frame: number;
  enterF: number;
  active: boolean;
  name: string;
  ruleText: string;
  verdict: 'yes' | 'no';
  counterTex?: string;
  verdictF: number;
}> = ({ frame, enterF, active, name, ruleText, verdict, counterTex, verdictF }) => {
  const t = easeOutQuart(prog(frame, enterF, 14));
  const showVerdict = frame >= verdictF;
  const vT = easeOutCubic(prog(frame, verdictF, 10));

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        padding: '15px 18px',
        borderRadius: 10,
        borderBottom: `1px solid ${PAPER.rule}`,
        backgroundColor: active ? 'rgba(217, 68, 41, 0.065)' : 'transparent',
        borderLeft: active ? `4px solid ${PAPER.accent}` : '4px solid transparent',
        opacity: t,
        transform: `translateY(${lerp(12, 0, t).toFixed(1)}px)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, minWidth: 0 }}>
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 30,
            fontWeight: 700,
            color: active ? PAPER.accent : PAPER.ink,
            width: 108,
            flexShrink: 0,
          }}
        >
          {name}
        </span>
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 24,
            color: PAPER.muted,
            whiteSpace: 'nowrap',
          }}
        >
          {ruleText}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          opacity: showVerdict ? vT : 0,
          flexShrink: 0,
        }}
      >
        {counterTex && (
          <Tex
            math={counterTex}
            size={25}
            color={verdict === 'yes' ? PAPER.ink : PAPER.accent}
          />
        )}
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 28,
            fontWeight: 800,
            color: verdict === 'yes' ? PAPER.ink : PAPER.accent,
            width: 68,
            textAlign: 'right',
          }}
        >
          {verdict === 'yes' ? '是 ✓' : '否 ✗'}
        </span>
      </div>
    </div>
  );
};
