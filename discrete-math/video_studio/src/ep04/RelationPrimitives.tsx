import React from 'react';
import { FONT_MONO, FONT_SANS, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { Tex } from '../ep01/MathPrimitives';

export type RelTone = 'normal' | 'accent' | 'gold' | 'muted';

export interface GraphNodeDef {
  id: string;
  x: number;
  y: number;
  labelTex: string;
  tone?: RelTone;
  popStartF?: number;
  sideNote?: React.ReactNode;
  sideAlign?: 'left' | 'right';
  sideColor?: string;
  sideRevealF?: number;
  sideOffsetX?: number;
}

export interface GraphEdgeDef {
  from: string;
  to: string;
  tone?: RelTone;
  /** Quadratic curve perpendicular offset (+ curves right of direction vector, - curves left) */
  curve?: number;
  /** For self-loops (from === to), angle in degrees (-90 = top, 0 = right, 90 = bottom, 180 = left) */
  loopAngleDeg?: number;
  /** Optional loop radius scale (default 1) */
  loopScale?: number;
  /** Frame when edge draws in */
  drawStartF?: number;
  /** Duration of draw-in animation */
  drawDurF?: number;
  /** Frame when edge fades out (e.g., Hasse slimming) */
  fadeOutStartF?: number;
  fadeOutDurF?: number;
  /** Frame when edge switches to highlighted tone */
  highlightStartF?: number;
  /** Whether to draw an arrowhead (default true) */
  directed?: boolean;
  /** Frame when arrowhead fades away (Hasse Step 3) */
  hideArrowStartF?: number;
  dashed?: boolean;
  width?: number;
}

export interface SubsetBoxDef {
  x: number;
  y: number;
  width: number;
  height: number;
  labelTex?: string;
  revealStartF: number;
  dimStartF?: number;
  color?: string;
}

function quadPoint(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  t: number
): [number, number] {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
}

function quadTangent(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  t: number
): [number, number] {
  return [
    2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]),
    2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]),
  ];
}

function arrowHeadPoints(
  tipX: number,
  tipY: number,
  angleRad: number,
  size = 13,
  spreadRad = 0.44
): string {
  const x1 = tipX - size * Math.cos(angleRad - spreadRad);
  const y1 = tipY - size * Math.sin(angleRad - spreadRad);
  const x2 = tipX - size * Math.cos(angleRad + spreadRad);
  const y2 = tipY - size * Math.sin(angleRad + spreadRad);
  return `${x1.toFixed(1)},${y1.toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

/**
 * Minimalist Editorial Directed Graph / Hasse Diagram Primitive.
 * Solid-filled circular medallions render above SVG edges so lines NEVER pierce KaTeX labels.
 */
export const DirectedGraph: React.FC<{
  surface: SurfaceName;
  frame: number;
  width: number;
  height: number;
  nodes: GraphNodeDef[];
  edges: GraphEdgeDef[];
  nodeRadius?: number;
  labelSize?: number;
  enterStartF?: number;
  subsetBox?: SubsetBoxDef;
  style?: React.CSSProperties;
}> = ({
  surface,
  frame,
  width,
  height,
  nodes,
  edges,
  nodeRadius = 34,
  labelSize = 36,
  enterStartF = 0,
  subsetBox,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const soft = isPaper ? PAPER.soft : LAB.soft;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const gold = isPaper ? '#9E6E1E' : LAB.gold;

  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const baseStroke = isPaper ? 'rgba(23, 23, 23, 0.52)' : 'rgba(243, 239, 231, 0.52)';
  const mutedStroke = isPaper ? 'rgba(23, 23, 23, 0.16)' : 'rgba(243, 239, 231, 0.16)';

  const boxIn = subsetBox ? easeOutQuart(prog(frame, subsetBox.revealStartF, 18)) : 0;
  const boxDim =
    subsetBox && subsetBox.dimStartF !== undefined
      ? easeOutCubic(prog(frame, subsetBox.dimStartF, 16))
      : 0;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        opacity: baseIn,
        transform: `translateY(${lerp(12, 0, baseIn).toFixed(1)}px)`,
        ...style,
      }}
    >
      {/* Layer 0: Optional Subset Dashed Box (for B = {2, 3, 4, 6}) */}
      {subsetBox && boxIn > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: subsetBox.x,
            top: subsetBox.y,
            width: subsetBox.width,
            height: subsetBox.height,
            borderRadius: 18,
            border: `2.8px dashed ${subsetBox.color ?? accent}`,
            backgroundColor: isPaper
              ? `rgba(217, 68, 41, ${(0.06 * (1 - 0.55 * boxDim)).toFixed(3)})`
              : `rgba(229, 75, 48, ${(0.09 * (1 - 0.55 * boxDim)).toFixed(3)})`,
            opacity: boxIn * lerp(1, 0.48, boxDim),
            transform: `scale(${lerp(0.95, 1, boxIn).toFixed(4)})`,
            boxSizing: 'border-box',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        >
          {subsetBox.labelTex && (
            <div
              style={{
                position: 'absolute',
                left: 14,
                top: 10,
                opacity: boxIn,
              }}
            >
              <Tex math={subsetBox.labelTex} size={28} color={subsetBox.color ?? accent} />
            </div>
          )}
        </div>
      )}

      {/* Layer 1: Crisp SVG Edges + Arrowheads */}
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
        {edges.map((e, idx) => {
          const a = nodeMap.get(e.from);
          const b = nodeMap.get(e.to);
          if (!a || !b) return null;

          const drawT =
            e.drawStartF !== undefined
              ? easeOutCubic(prog(frame, e.drawStartF, e.drawDurF ?? 16))
              : 1;
          if (drawT <= 0.01) return null;

          const fadeT =
            e.fadeOutStartF !== undefined
              ? 1 - easeOutCubic(prog(frame, e.fadeOutStartF, e.fadeOutDurF ?? 18))
              : 1;
          if (fadeT <= 0.01) return null;

          const hlActive =
            e.highlightStartF === undefined ? true : frame >= e.highlightStartF;
          const effTone: RelTone = hlActive ? e.tone ?? 'normal' : 'normal';

          const stroke =
            effTone === 'accent'
              ? accent
              : effTone === 'gold'
              ? gold
              : effTone === 'muted'
              ? mutedStroke
              : baseStroke;

          const sw =
            e.width ??
            (effTone === 'accent' || effTone === 'gold' ? 3.8 : 2.8);

          const arrowVis =
            e.directed === false
              ? 0
              : e.hideArrowStartF !== undefined
              ? 1 - easeOutCubic(prog(frame, e.hideArrowStartF, 14))
              : 1;

          // Case 1: Self-loop
          if (e.from === e.to) {
            const ang = ((e.loopAngleDeg ?? -90) * Math.PI) / 180;
            const sc = e.loopScale ?? 1;
            const r = nodeRadius + 2;
            const spread = 0.42;
            const sx = a.x + r * Math.cos(ang - spread);
            const sy = a.y + r * Math.sin(ang - spread);
            const ex = a.x + (r + 3) * Math.cos(ang + spread);
            const ey = a.y + (r + 3) * Math.sin(ang + spread);

            const ctrlDist = (nodeRadius * 1.95 + 24) * sc;
            const cSpread = 0.72;
            const c1x = a.x + ctrlDist * Math.cos(ang - cSpread);
            const c1y = a.y + ctrlDist * Math.sin(ang - cSpread);
            const c2x = a.x + ctrlDist * Math.cos(ang + cSpread);
            const c2y = a.y + ctrlDist * Math.sin(ang + cSpread);

            const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(
              1
            )}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
            const pathLen = 190 * sc;
            const tipAngle = Math.atan2(ey - c2y, ex - c2x);
            const headOp = clamp01((drawT - 0.65) / 0.35) * arrowVis * fadeT;

            return (
              <g key={`loop-${e.from}-${idx}`} opacity={fadeT}>
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={sw}
                  strokeLinecap="round"
                  strokeDasharray={e.dashed ? '7 6' : pathLen}
                  strokeDashoffset={e.dashed ? 0 : pathLen * (1 - drawT)}
                  opacity={e.dashed ? drawT : 1}
                />
                {headOp > 0.02 && (
                  <polyline
                    points={arrowHeadPoints(ex, ey, tipAngle, 12, 0.46)}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={sw}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={headOp}
                  />
                )}
              </g>
            );
          }

          // Case 2: Edge between distinct nodes a -> b
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;
          // Perpendicular unit vector (rotated +90 deg)
          const nx = -uy;
          const ny = ux;
          const curve = e.curve ?? 0;

          const midX = (a.x + b.x) / 2 + nx * curve;
          const midY = (a.y + b.y) / 2 + ny * curve;

          // Compute exact start & end points outside the node circles along the curve tangents
          const startAng = Math.atan2(midY - a.y, midX - a.x);
          const endAng = Math.atan2(midY - b.y, midX - b.x);
          const sx = a.x + (nodeRadius + 2) * Math.cos(startAng);
          const sy = a.y + (nodeRadius + 2) * Math.sin(startAng);
          const endPad = e.directed === false ? nodeRadius + 2 : nodeRadius + 5;
          const ex = b.x + endPad * Math.cos(endAng);
          const ey = b.y + endPad * Math.sin(endAng);

          const p0: [number, number] = [sx, sy];
          const p1: [number, number] = [midX, midY];
          const p2: [number, number] = [ex, ey];

          // Approximate quadratic length
          const approxLen =
            (Math.hypot(midX - sx, midY - sy) +
              Math.hypot(ex - midX, ey - midY) +
              Math.hypot(ex - sx, ey - sy)) *
              0.52 +
            10;

          const [tx, ty] = quadTangent(p0, p1, p2, 1);
          const tipAngle = Math.atan2(ty, tx);
          const [curX, curY] = quadPoint(p0, p1, p2, 1);
          const headOp = clamp01((drawT - 0.65) / 0.35) * arrowVis * fadeT;

          const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(
            1
          )} ${ex.toFixed(1)} ${ey.toFixed(1)}`;

          return (
            <g key={`edge-${e.from}-${e.to}-${idx}`} opacity={fadeT}>
              <path
                d={d}
                fill="none"
                stroke={stroke}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeDasharray={e.dashed ? '8 7' : approxLen}
                strokeDashoffset={e.dashed ? 0 : approxLen * (1 - drawT)}
                opacity={e.dashed ? drawT : 1}
              />
              {headOp > 0.02 && (
                <polyline
                  points={arrowHeadPoints(curX, curY, tipAngle, 13, 0.44)}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={sw}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={headOp}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Layer 2: Solid-filled circular node medallions with centered KaTeX */}
      {nodes.map((n) => {
        const tone = n.tone ?? 'normal';
        const pop =
          n.popStartF !== undefined
            ? anticipatePop(frame, n.popStartF, 14, {
                alreadyVisible: true,
                dipScale: 0.93,
                overshootScale: 1.09,
                crouchY: 2,
              })
            : { scale: 1, y: 0, opacity: 1 };

        const fill =
          tone === 'accent'
            ? isPaper
              ? '#FCEAE5'
              : '#2D1410'
            : tone === 'gold'
            ? isPaper
              ? '#F7EFE0'
              : '#221C11'
            : isPaper
            ? PAPER.card
            : '#161820';

        const borderColor =
          tone === 'accent'
            ? accent
            : tone === 'gold'
            ? gold
            : tone === 'muted'
            ? isPaper
              ? 'rgba(23,23,23,0.20)'
              : 'rgba(243,239,231,0.20)'
            : isPaper
            ? 'rgba(23,23,23,0.68)'
            : 'rgba(243,239,231,0.62)';

        const borderW = tone === 'accent' || tone === 'gold' ? 3.2 : 2.2;
        const textColor =
          tone === 'accent'
            ? accent
            : tone === 'gold'
            ? gold
            : tone === 'muted'
            ? soft
            : ink;

        const sideT =
          n.sideNote !== undefined
            ? n.sideRevealF !== undefined
              ? easeOutCubic(prog(frame, n.sideRevealF, 14))
              : 1
            : 0;

        const sideOff = n.sideOffsetX ?? 16;

        return (
          <React.Fragment key={n.id}>
            <div
              style={{
                position: 'absolute',
                left: n.x - nodeRadius,
                top: n.y - nodeRadius,
                width: nodeRadius * 2,
                height: nodeRadius * 2,
                borderRadius: '50%',
                backgroundColor: fill,
                border: `${borderW}px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
                zIndex: 2,
                opacity: tone === 'muted' ? 0.56 : 1,
                transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
              }}
            >
              <Tex math={n.labelTex} size={labelSize} color={textColor} />
            </div>

            {n.sideNote && sideT > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  left:
                    n.sideAlign === 'left'
                      ? n.x - nodeRadius - sideOff - 196
                      : n.x + nodeRadius + sideOff,
                  top: n.y - 17,
                  width: 196,
                  textAlign: n.sideAlign === 'left' ? 'right' : 'left',
                  fontFamily: FONT_SANS,
                  fontSize: 25,
                  fontWeight: 600,
                  color: n.sideColor ?? muted,
                  whiteSpace: 'nowrap',
                  opacity: sideT,
                  transform: `translateX(${lerp(n.sideAlign === 'left' ? 10 : -10, 0, sideT).toFixed(1)}px)`,
                  zIndex: 3,
                }}
              >
                {n.sideNote}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export interface MatrixCellSpec {
  val: 0 | 1;
  added?: boolean;
  revealF?: number;
}

/**
 * Editorial 4x4 Relation Matrix with crisp tall SVG brackets and synchronized vermilion 1 pop-ins.
 */
export const RelationMatrix4: React.FC<{
  surface: SurfaceName;
  frame: number;
  titleTex: string;
  cells: MatrixCellSpec[][];
  highlightDiagonal?: boolean;
  enterStartF?: number;
  style?: React.CSSProperties;
}> = ({
  surface,
  frame,
  titleTex,
  cells,
  highlightDiagonal = false,
  enterStartF = 0,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const soft = isPaper ? PAPER.soft : LAB.soft;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.rule : LAB.rule;

  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));
  const cellSize = 62;
  const gap = 8;
  const gridW = cellSize * 4 + gap * 3;
  const gridH = cellSize * 4 + gap * 3;
  const bracketH = gridH + 16;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: baseIn,
        transform: `translateY(${lerp(14, 0, baseIn).toFixed(1)}px)`,
        ...style,
      }}
    >
      {/* Matrix symbol header */}
      <div style={{ marginBottom: 14 }}>
        <Tex math={titleTex} size={34} color={ink} />
      </div>

      {/* Column index header 1 2 3 4 */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(4, ${cellSize}px)`,
          gap,
          marginLeft: 32,
          marginBottom: 6,
        }}
      >
        {[1, 2, 3, 4].map((c) => (
          <div
            key={c}
            style={{
              textAlign: 'center',
              fontFamily: FONT_MONO,
              fontSize: 20,
              color: soft,
            }}
          >
            {c}
          </div>
        ))}
      </div>

      {/* Row indices + Left Bracket + 4x4 Grid + Right Bracket */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {/* Row indices */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap,
            width: 24,
            marginRight: 8,
          }}
        >
          {[1, 2, 3, 4].map((r) => (
            <div
              key={r}
              style={{
                height: cellSize,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                fontFamily: FONT_MONO,
                fontSize: 20,
                color: soft,
              }}
            >
              {r}
            </div>
          ))}
        </div>

        {/* Left SVG bracket */}
        <svg width={16} height={bracketH} viewBox={`0 0 16 ${bracketH}`} style={{ marginRight: 6 }}>
          <path
            d={`M 14 2 L 3 2 L 3 ${bracketH - 2} L 14 ${bracketH - 2}`}
            fill="none"
            stroke={muted}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* 4x4 Cells */}
        <div
          style={{
            position: 'relative',
            width: gridW,
            height: gridH,
            display: 'grid',
            gridTemplateColumns: `repeat(4, ${cellSize}px)`,
            gridTemplateRows: `repeat(4, ${cellSize}px)`,
            gap,
          }}
        >
          {highlightDiagonal && (
            <svg
              width={gridW}
              height={gridH}
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}
            >
              <line
                x1={14}
                y1={14}
                x2={gridW - 14}
                y2={gridH - 14}
                stroke={accent}
                strokeWidth={2}
                strokeDasharray="5 5"
                opacity={0.42}
              />
            </svg>
          )}
          {cells.map((row, ri) =>
            row.map((cell, ci) => {
              const isAddedActive =
                cell.added && (cell.revealF === undefined || frame >= cell.revealF);
              const effVal = cell.added ? (isAddedActive ? 1 : 0) : cell.val;
              const pop =
                cell.added && cell.revealF !== undefined && frame >= cell.revealF
                  ? anticipatePop(frame, cell.revealF, 12, {
                      alreadyVisible: true,
                      dipScale: 0.9,
                      overshootScale: 1.15,
                      crouchY: 2,
                    })
                  : { scale: 1, y: 0, opacity: 1 };

              const bg = isAddedActive
                ? isPaper
                  ? 'rgba(217, 68, 41, 0.14)'
                  : 'rgba(229, 75, 48, 0.22)'
                : effVal === 1
                ? isPaper
                  ? 'rgba(23, 23, 23, 0.06)'
                  : 'rgba(243, 239, 231, 0.09)'
                : 'transparent';

              const border = isAddedActive
                ? `2px solid ${accent}`
                : `1px solid ${rule}`;

              return (
                <div
                  key={`${ri}-${ci}`}
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    borderRadius: 8,
                    backgroundColor: bg,
                    border,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_MONO,
                    fontSize: 32,
                    fontWeight: isAddedActive || effVal === 1 ? 700 : 400,
                    color: isAddedActive ? accent : effVal === 1 ? ink : soft,
                    opacity: effVal === 0 ? 0.42 : 1,
                    transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
                  }}
                >
                  {effVal}
                </div>
              );
            })
          )}
        </div>

        {/* Right SVG bracket */}
        <svg width={16} height={bracketH} viewBox={`0 0 16 ${bracketH}`} style={{ marginLeft: 6 }}>
          <path
            d={`M 2 2 L 13 2 L 13 ${bracketH - 2} L 2 ${bracketH - 2}`}
            fill="none"
            stroke={muted}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};
