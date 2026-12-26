import React from 'react';
import { FONT_MONO, FONT_SANS, LAB, PAPER } from '../vibe/tokens';
import {
  anticipatePop,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. EXPRESSION TREE VISUALIZER — (a + b × c) ÷ (d - e) on Obsidian Lab
 * ============================================================================ */

interface ExprNodeDef {
  id: string;
  tex: string;
  x: number;
  y: number;
  isOp: boolean;
  enterF: number;
  parentId?: string;
}

const EXPR_NODES: ExprNodeDef[] = [
  { id: 'div', tex: '\\div', x: 460, y: 66, isOp: true, enterF: 635 },
  { id: 'add', tex: '+', x: 258, y: 186, isOp: true, enterF: 726, parentId: 'div' },
  { id: 'sub', tex: '-', x: 672, y: 186, isOp: true, enterF: 878, parentId: 'div' },
  { id: 'a', tex: 'a', x: 146, y: 312, isOp: false, enterF: 752, parentId: 'add' },
  { id: 'mul', tex: '\\times', x: 368, y: 312, isOp: true, enterF: 794, parentId: 'add' },
  { id: 'd', tex: 'd', x: 576, y: 312, isOp: false, enterF: 904, parentId: 'sub' },
  { id: 'e', tex: 'e', x: 768, y: 312, isOp: false, enterF: 932, parentId: 'sub' },
  { id: 'b', tex: 'b', x: 294, y: 420, isOp: false, enterF: 822, parentId: 'mul' },
  { id: 'c', tex: 'c', x: 442, y: 420, isOp: false, enterF: 844, parentId: 'mul' },
];

export const PREORDER_IDS = ['div', 'add', 'a', 'mul', 'b', 'c', 'sub', 'd', 'e'] as const;
export const POSTORDER_IDS = ['a', 'b', 'c', 'mul', 'add', 'd', 'e', 'sub', 'div'] as const;

const NODE_MAP: Record<string, ExprNodeDef> = Object.fromEntries(
  EXPR_NODES.map((n) => [n.id, n])
);

export const ExpressionTreeViz: React.FC<{
  frame: number;
  scanMode: 'none' | 'pre' | 'post';
  scanCount: number; // 0..9 visited count
  showLeftHint?: boolean;
}> = ({ frame, scanMode, scanCount, showLeftHint = false }) => {
  const order = scanMode === 'pre' ? PREORDER_IDS : scanMode === 'post' ? POSTORDER_IDS : [];
  const visitedMap = new Map<string, number>();
  for (let i = 0; i < Math.min(scanCount, order.length); i++) {
    visitedMap.set(order[i], i + 1);
  }
  const activeId = scanCount > 0 && scanCount <= order.length ? order[scanCount - 1] : null;
  const scanAccent = scanMode === 'post' ? LAB.gold : LAB.accent;

  return (
    <div style={{ position: 'relative', width: 920, height: 472, margin: '0 auto' }}>
      <svg
        width={920}
        height={472}
        viewBox="0 0 920 472"
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        {/* Edges */}
        {EXPR_NODES.filter((n) => n.parentId).map((n) => {
          const p = NODE_MAP[n.parentId!];
          const t = easeOutQuart(prog(frame, n.enterF - 8, 16));
          if (t <= 0.01) return null;
          const dx = n.x - p.x;
          const dy = n.y - p.y;
          const len = Math.hypot(dx, dy);
          const rStart = p.isOp ? 36 : 30;
          const rEnd = n.isOp ? 36 : 30;
          const x1 = p.x + (dx / len) * rStart;
          const y1 = p.y + (dy / len) * rStart;
          const x2 = n.x - (dx / len) * rEnd;
          const y2 = n.y - (dy / len) * rEnd;
          const segLen = Math.hypot(x2 - x1, y2 - y1);
          const isChildVisited = visitedMap.has(n.id);
          return (
            <line
              key={`edge-${n.id}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isChildVisited ? scanAccent : LAB.ruleStrong}
              strokeWidth={isChildVisited ? 3.2 : 2.4}
              strokeLinecap="round"
              strokeDasharray={segLen}
              strokeDashoffset={segLen * (1 - t)}
              opacity={isChildVisited ? 0.92 : 0.72}
            />
          );
        })}

        {/* Subtle Left-Child annotation for non-commutative operators */}
        {showLeftHint && frame >= 896 && (
          <g opacity={easeOutCubic(prog(frame, 896, 16))}>
            <text
              x={556}
              y={246}
              fill={LAB.gold}
              fontFamily={FONT_SANS}
              fontSize={20}
              fontWeight={600}
              textAnchor="end"
            >
              被减数放左
            </text>
          </g>
        )}
      </svg>

      {/* Nodes rendered as crisp HTML circles with KaTeX */}
      {EXPR_NODES.map((n) => {
        const pop = anticipatePop(frame, n.enterF, 16, {
          dipScale: 0.9,
          overshootScale: 1.09,
          crouchY: 5,
        });
        if (pop.opacity <= 0.01) return null;
        const size = n.isOp ? 72 : 62;
        const seqNum = visitedMap.get(n.id);
        const isCurrent = activeId === n.id;
        const isRootIntro = n.id === 'div' && scanMode === 'none';

        const borderColor = isCurrent
          ? scanAccent
          : seqNum !== undefined
          ? scanAccent
          : isRootIntro
          ? LAB.accent
          : n.isOp
          ? 'rgba(243, 239, 231, 0.45)'
          : 'rgba(215, 179, 108, 0.52)';

        const bgColor = isCurrent
          ? scanMode === 'post'
            ? 'rgba(215, 179, 108, 0.24)'
            : 'rgba(229, 75, 48, 0.28)'
          : seqNum !== undefined
          ? scanMode === 'post'
            ? 'rgba(215, 179, 108, 0.12)'
            : 'rgba(229, 75, 48, 0.14)'
          : isRootIntro
          ? 'rgba(229, 75, 48, 0.16)'
          : n.isOp
          ? '#161922'
          : '#111319';

        return (
          <div
            key={n.id}
            style={{
              position: 'absolute',
              left: n.x - size / 2,
              top: n.y - size / 2,
              width: size,
              height: size,
              borderRadius: n.isOp ? '50%' : 14,
              backgroundColor: bgColor,
              border: `${isCurrent || isRootIntro ? 3 : 2}px solid ${borderColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pop.opacity,
              transform: `translateY(${pop.y.toFixed(1)}px) scale(${(
                pop.scale * (isCurrent ? 1.08 : 1)
              ).toFixed(4)})`,
            }}
          >
            <Tex
              math={n.tex}
              size={n.isOp ? 42 : 38}
              color={
                isCurrent
                  ? '#FFFFFF'
                  : seqNum !== undefined
                  ? scanAccent
                  : isRootIntro
                  ? LAB.accent
                  : n.isOp
                  ? LAB.ink
                  : LAB.gold
              }
            />
            {seqNum !== undefined && (
              <div
                style={{
                  position: 'absolute',
                  top: -12,
                  right: -12,
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  backgroundColor: scanAccent,
                  color: scanMode === 'post' ? '#121214' : '#FFFFFF',
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {seqNum}
              </div>
            )}
          </div>
        );
      })}

      {/* Root label */}
      {frame >= 650 && scanMode === 'none' && (
        <div
          style={{
            position: 'absolute',
            left: 514,
            top: 48,
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 600,
            color: LAB.accent,
            opacity: easeOutCubic(prog(frame, 650, 14)),
            whiteSpace: 'nowrap',
          }}
        >
          ← 最后算，放树根
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. FACE DEGREE PITFALLS VISUALIZER — 4-Vertex Planar Graph (Loop + Pendant)
 * ============================================================================ */

export const FaceDegreeGraphViz: React.FC<{
  frame: number;
  enterF: number;
  pendantFocusF: number;
  pendantWalkF: number;
  loopFocusF: number;
  degShowF: number;
}> = ({ frame, enterF, pendantFocusF, pendantWalkF, loopFocusF, degShowF }) => {
  const baseT = easeOutQuart(prog(frame, enterF, 20));
  const penFocus = easeOutCubic(prog(frame, pendantFocusF, 16));
  const walkOutT = easeOutQuart(prog(frame, pendantWalkF, 26));
  const walkBackT = easeOutQuart(prog(frame, pendantWalkF + 28, 26));
  const loopFocus = easeOutCubic(prog(frame, loopFocusF, 16));
  const degT = easeOutQuart(prog(frame, degShowF, 18));

  // Coordinates inside 900x450 stage
  const v1 = { x: 326, y: 186 };
  const v2 = { x: 168, y: 366 };
  const v3 = { x: 484, y: 366 };
  const v4 = { x: 734, y: 366 };

  const loopPath = `M ${v1.x} ${v1.y} C ${v1.x - 102} ${v1.y - 156}, ${v1.x + 102} ${v1.y - 156}, ${v1.x} ${v1.y}`;
  const outerLoopArc = `M ${v1.x - 64} ${v1.y - 68} C ${v1.x - 84} ${v1.y - 160}, ${v1.x + 84} ${v1.y - 160}, ${v1.x + 64} ${v1.y - 68}`;

  const pendantActive = frame >= pendantFocusF && frame < loopFocusF;
  const loopActive = frame >= loopFocusF;

  return (
    <div
      style={{
        position: 'relative',
        width: 900,
        height: 454,
        margin: '0 auto',
        opacity: baseT,
        transform: `translateY(${lerp(14, 0, baseT).toFixed(1)}px)`,
      }}
    >
      <svg
        width={900}
        height={454}
        viewBox="0 0 900 454"
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        <defs>
          <marker
            id="ep19-arrow-red"
            viewBox="0 0 12 12"
            refX="9"
            refY="6"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M 1 2 L 10 6 L 1 10 z" fill={PAPER.accent} />
          </marker>
        </defs>

        {/* Subtle tinted face fills */}
        <polygon
          points={`${v1.x},${v1.y} ${v2.x},${v2.y} ${v3.x},${v3.y}`}
          fill="rgba(23, 23, 23, 0.045)"
        />
        <path
          d={loopPath}
          fill={loopActive ? 'rgba(217, 68, 41, 0.14)' : 'rgba(23, 23, 23, 0.045)'}
          stroke={loopActive ? PAPER.accent : PAPER.ink}
          strokeWidth={loopActive ? 5 : 3.6}
          strokeLinecap="round"
        />

        {/* Triangle edges */}
        <line x1={v1.x} y1={v1.y} x2={v2.x} y2={v2.y} stroke={PAPER.ink} strokeWidth={3.6} />
        <line x1={v2.x} y1={v2.y} x2={v3.x} y2={v3.y} stroke={PAPER.ink} strokeWidth={3.6} />
        <line x1={v3.x} y1={v3.y} x2={v1.x} y2={v1.y} stroke={PAPER.ink} strokeWidth={3.6} />

        {/* Pendant edge (cut edge) v3 - v4 */}
        <line
          x1={v3.x}
          y1={v3.y}
          x2={v4.x}
          y2={v4.y}
          stroke={pendantActive || degT > 0.1 ? PAPER.accent : PAPER.ink}
          strokeWidth={pendantActive ? 5.6 : 4}
          strokeLinecap="round"
        />

        {/* Pendant edge double-traversal arrows (out on top, back on bottom) */}
        {walkOutT > 0.02 && (
          <path
            d={`M ${v3.x + 28} ${v3.y - 34} Q ${(v3.x + v4.x) / 2} ${v3.y - 44} ${v4.x - 24} ${v3.y - 34}`}
            fill="none"
            stroke={PAPER.accent}
            strokeWidth={3.5}
            strokeDasharray={220}
            strokeDashoffset={220 * (1 - walkOutT)}
            markerEnd={walkOutT > 0.85 ? 'url(#ep19-arrow-red)' : undefined}
            opacity={pendantActive ? 1 : 0.55}
          />
        )}
        {walkBackT > 0.02 && (
          <path
            d={`M ${v4.x - 24} ${v3.y + 34} Q ${(v3.x + v4.x) / 2} ${v3.y + 44} ${v3.x + 28} ${v3.y + 34}`}
            fill="none"
            stroke={PAPER.accent}
            strokeWidth={3.5}
            strokeDasharray={220}
            strokeDashoffset={220 * (1 - walkBackT)}
            markerEnd={walkBackT > 0.85 ? 'url(#ep19-arrow-red)' : undefined}
            opacity={pendantActive ? 1 : 0.55}
          />
        )}

        {/* Outer walk arc around self-loop */}
        {loopFocus > 0.02 && (
          <path
            d={outerLoopArc}
            fill="none"
            stroke={PAPER.accent}
            strokeWidth={3.2}
            strokeDasharray="8 6"
            opacity={loopFocus * 0.85}
          />
        )}

        {/* Vertices */}
        {[
          { id: 'v1', ...v1 },
          { id: 'v2', ...v2 },
          { id: 'v3', ...v3 },
          { id: 'v4', ...v4 },
        ].map((v) => (
          <circle
            key={v.id}
            cx={v.x}
            cy={v.y}
            r={12}
            fill={PAPER.card}
            stroke={PAPER.ink}
            strokeWidth={3.6}
          />
        ))}
      </svg>

      {/* Vertex Labels (KaTeX) */}
      <div style={{ position: 'absolute', left: v1.x - 52, top: v1.y - 16 }}>
        <Tex math="v_1" size={28} color={PAPER.muted} />
      </div>
      <div style={{ position: 'absolute', left: v2.x - 42, top: v2.y + 14 }}>
        <Tex math="v_2" size={28} color={PAPER.muted} />
      </div>
      <div style={{ position: 'absolute', left: v3.x - 16, top: v3.y + 18 }}>
        <Tex math="v_3" size={28} color={PAPER.muted} />
      </div>
      <div style={{ position: 'absolute', left: v4.x + 18, top: v4.y - 16 }}>
        <Tex math="v_4" size={28} color={PAPER.muted} />
      </div>

      {/* Face R1 (triangle) */}
      <div
        style={{
          position: 'absolute',
          left: v1.x - 52,
          top: 288,
          width: 104,
          textAlign: 'center',
        }}
      >
        <Tex math="R_1" size={34} color={PAPER.ink} />
        {degT > 0.05 && (
          <div style={{ marginTop: 2, opacity: degT }}>
            <Tex math="\deg = 3" size={24} color={PAPER.muted} />
          </div>
        )}
      </div>

      {/* Face R2 (inside self-loop) */}
      <div
        style={{
          position: 'absolute',
          left: v1.x - 36,
          top: 96,
          width: 72,
          textAlign: 'center',
        }}
      >
        <Tex math="R_2" size={30} color={loopActive ? PAPER.accent : PAPER.ink} />
      </div>
      {loopFocus > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: v1.x + 76,
            top: 66,
            opacity: loopFocus,
            fontFamily: FONT_SANS,
            fontSize: 23,
            fontWeight: 600,
            color: PAPER.accent,
            whiteSpace: 'nowrap',
          }}
        >
          自环：内 <Tex math="R_2" size={24} color={PAPER.accent} /> 算 <Tex math="1" size={24} color={PAPER.accent} /> 度，外再 <Tex math="+1" size={24} color={PAPER.accent} />
        </div>
      )}

      {/* Face R0 (outer face) */}
      <div
        style={{
          position: 'absolute',
          left: 642,
          top: 158,
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <Tex math="R_0" size={36} color={PAPER.ink} />
          <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted, fontWeight: 600 }}>
            外部面
          </span>
        </div>
        {degT > 0.05 && (
          <div style={{ marginTop: 4, opacity: degT }}>
            <Tex math="\deg(R_0) = 6" size={28} color={PAPER.accent} />
          </div>
        )}
      </div>

      {/* Pendant edge +2 callout */}
      {penFocus > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: 536,
            top: 266,
            opacity: penFocus,
            fontFamily: FONT_SANS,
            fontSize: 23,
            fontWeight: 700,
            color: PAPER.accent,
            whiteSpace: 'nowrap',
          }}
        >
          悬挂边：正反走 2 趟 <Tex math="\Rightarrow +2" size={26} color={PAPER.accent} />
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. DUAL GRAPH CONSTRUCTION VISUALIZER — Quad + Diagonal on Obsidian Lab
 * ============================================================================ */

const StarMark: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  fill: string;
  scale?: number;
}> = ({ cx, cy, r = 16, fill, scale = 1 }) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`);
  }
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale.toFixed(4)}) translate(${-cx} ${-cy})`}>
      <polygon points={pts.join(' ')} fill={fill} stroke="#0B0C0F" strokeWidth={1.6} />
    </g>
  );
};

export const DualGraphConstructionViz: React.FC<{
  frame: number;
  primalEnterF: number;
  facesLabelF: number;
  starsInnerF: number;
  starOuterF: number;
  dualDiagF: number;
  dualOuterRightF: number;
  dualOuterLeftF: number;
  dimPrimalF: number;
}> = ({
  frame,
  primalEnterF,
  facesLabelF,
  starsInnerF,
  starOuterF,
  dualDiagF,
  dualOuterRightF,
  dualOuterLeftF,
  dimPrimalF,
}) => {
  const primalT = easeOutQuart(prog(frame, primalEnterF, 20));
  const faceT = easeOutCubic(prog(frame, facesLabelF, 16));
  const starInPop = anticipatePop(frame, starsInnerF, 16, { dipScale: 0.85, overshootScale: 1.15 });
  const starOutPop = anticipatePop(frame, starOuterF, 16, { dipScale: 0.85, overshootScale: 1.18 });

  const diagEdgeT = easeOutQuart(prog(frame, dualDiagF, 22));
  const rightEdgesT = easeOutQuart(prog(frame, dualOuterRightF, 28));
  const leftEdgesT = easeOutQuart(prog(frame, dualOuterLeftF, 34));
  const dimT = easeOutCubic(prog(frame, dimPrimalF, 20));

  // Primal vertices (quad + diagonal v1-v3) inside 920x500
  const v1 = { x: 375, y: 112 };
  const v2 = { x: 162, y: 250 };
  const v3 = { x: 375, y: 388 };
  const v4 = { x: 588, y: 250 };

  // Dual vertices (stars)
  const s1 = { x: 294, y: 250 }; // inside R1
  const s2 = { x: 456, y: 250 }; // inside R2
  const s0 = { x: 786, y: 250 }; // outside in R0

  const primalOpacity = lerp(1, 0.34, dimT);

  // Dual edge paths (each crosses its exact primal edge cleanly once)
  const dDiag = `M ${s1.x} ${s1.y} L ${s2.x} ${s2.y}`;
  const dRightTop = `M ${s2.x} ${s2.y} C 488 158, 636 138, ${s0.x} ${s0.y}`;
  const dRightBot = `M ${s2.x} ${s2.y} C 488 342, 636 362, ${s0.x} ${s0.y}`;
  const dLeftTop = `M ${s1.x} ${s1.y} C 218 156, 282 28, 498 34 C 668 38, 742 130, ${s0.x} ${s0.y}`;
  const dLeftBot = `M ${s1.x} ${s1.y} C 218 344, 282 472, 498 466 C 668 462, 742 370, ${s0.x} ${s0.y}`;

  return (
    <div
      style={{
        position: 'relative',
        width: 920,
        height: 500,
        margin: '0 auto',
        opacity: primalT,
        transform: `translateY(${lerp(16, 0, primalT).toFixed(1)}px)`,
      }}
    >
      <svg
        width={920}
        height={500}
        viewBox="0 0 920 500"
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        {/* Subtle face fills */}
        <g opacity={primalOpacity}>
          <polygon
            points={`${v1.x},${v1.y} ${v2.x},${v2.y} ${v3.x},${v3.y}`}
            fill="rgba(243, 239, 231, 0.045)"
          />
          <polygon
            points={`${v1.x},${v1.y} ${v4.x},${v4.y} ${v3.x},${v3.y}`}
            fill="rgba(215, 179, 108, 0.045)"
          />

          {/* Primal 5 edges */}
          <line x1={v1.x} y1={v1.y} x2={v2.x} y2={v2.y} stroke={LAB.ink} strokeWidth={3.4} />
          <line x1={v2.x} y1={v2.y} x2={v3.x} y2={v3.y} stroke={LAB.ink} strokeWidth={3.4} />
          <line x1={v3.x} y1={v3.y} x2={v4.x} y2={v4.y} stroke={LAB.ink} strokeWidth={3.4} />
          <line x1={v4.x} y1={v4.y} x2={v1.x} y2={v1.y} stroke={LAB.ink} strokeWidth={3.4} />
          <line x1={v1.x} y1={v1.y} x2={v3.x} y2={v3.y} stroke={LAB.ink} strokeWidth={3.4} />

          {/* Primal 4 vertices */}
          {[v1, v2, v3, v4].map((v, idx) => (
            <circle
              key={idx}
              cx={v.x}
              cy={v.y}
              r={10.5}
              fill={LAB.bg}
              stroke={LAB.ink}
              strokeWidth={3.2}
            />
          ))}
        </g>

        {/* Dual edges (Step 2: dashed vermilion & gold curves) */}
        {diagEdgeT > 0.01 && (
          <path
            d={dDiag}
            fill="none"
            stroke={LAB.accent}
            strokeWidth={4.2}
            strokeDasharray={diagEdgeT >= 0.98 ? '10 7' : 180}
            strokeDashoffset={diagEdgeT >= 0.98 ? 0 : 180 * (1 - diagEdgeT)}
            strokeLinecap="round"
          />
        )}
        {rightEdgesT > 0.01 && (
          <>
            <path
              d={dRightTop}
              fill="none"
              stroke={LAB.gold}
              strokeWidth={3.8}
              strokeDasharray={rightEdgesT >= 0.98 ? '10 7' : 420}
              strokeDashoffset={rightEdgesT >= 0.98 ? 0 : 420 * (1 - rightEdgesT)}
              strokeLinecap="round"
            />
            <path
              d={dRightBot}
              fill="none"
              stroke={LAB.gold}
              strokeWidth={3.8}
              strokeDasharray={rightEdgesT >= 0.98 ? '10 7' : 420}
              strokeDashoffset={rightEdgesT >= 0.98 ? 0 : 420 * (1 - rightEdgesT)}
              strokeLinecap="round"
            />
          </>
        )}
        {leftEdgesT > 0.01 && (
          <>
            <path
              d={dLeftTop}
              fill="none"
              stroke={LAB.accent}
              strokeWidth={3.8}
              strokeDasharray={leftEdgesT >= 0.98 ? '10 7' : 780}
              strokeDashoffset={leftEdgesT >= 0.98 ? 0 : 780 * (1 - leftEdgesT)}
              strokeLinecap="round"
            />
            <path
              d={dLeftBot}
              fill="none"
              stroke={LAB.accent}
              strokeWidth={3.8}
              strokeDasharray={leftEdgesT >= 0.98 ? '10 7' : 780}
              strokeDashoffset={leftEdgesT >= 0.98 ? 0 : 780 * (1 - leftEdgesT)}
              strokeLinecap="round"
            />
          </>
        )}

        {/* Dual star vertices (Step 1) */}
        {starInPop.opacity > 0.01 && (
          <g opacity={starInPop.opacity}>
            <StarMark cx={s1.x} cy={s1.y} r={17} fill={LAB.accent} scale={starInPop.scale} />
            <StarMark cx={s2.x} cy={s2.y} r={17} fill={LAB.accent} scale={starInPop.scale} />
          </g>
        )}
        {starOutPop.opacity > 0.01 && (
          <g opacity={starOutPop.opacity}>
            <circle
              cx={s0.x}
              cy={s0.y}
              r={28}
              fill="none"
              stroke={LAB.gold}
              strokeWidth={2}
              strokeDasharray="5 5"
              opacity={0.7}
            />
            <StarMark cx={s0.x} cy={s0.y} r={19} fill={LAB.gold} scale={starOutPop.scale} />
          </g>
        )}
      </svg>

      {/* Primal vertex labels */}
      <div style={{ opacity: primalOpacity }}>
        <div style={{ position: 'absolute', left: v1.x - 14, top: v1.y - 42 }}>
          <Tex math="v_1" size={26} color={LAB.muted} />
        </div>
        <div style={{ position: 'absolute', left: v2.x - 42, top: v2.y - 16 }}>
          <Tex math="v_2" size={26} color={LAB.muted} />
        </div>
        <div style={{ position: 'absolute', left: v3.x - 14, top: v3.y + 16 }}>
          <Tex math="v_3" size={26} color={LAB.muted} />
        </div>
        <div style={{ position: 'absolute', left: v4.x + 16, top: v4.y - 16 }}>
          <Tex math="v_4" size={26} color={LAB.muted} />
        </div>
      </div>

      {/* Face labels before stars appear, then dual vertex labels */}
      {faceT > 0.02 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: s1.x - 20,
              top: s1.y - 62,
              opacity: faceT * (starInPop.opacity > 0.5 ? 0.55 : 1),
            }}
          >
            <Tex math="R_1" size={28} color={LAB.ink} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: s2.x - 16,
              top: s2.y - 62,
              opacity: faceT * (starInPop.opacity > 0.5 ? 0.55 : 1),
            }}
          >
            <Tex math="R_2" size={28} color={LAB.ink} />
          </div>
          <div
            style={{
              position: 'absolute',
              left: s0.x - 44,
              top: s0.y - 96,
              opacity: faceT,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Tex math="R_0" size={28} color={LAB.gold} />
            <span style={{ fontFamily: FONT_SANS, fontSize: 20, color: LAB.muted }}>外部面</span>
          </div>
        </>
      )}

      {/* Dual star labels */}
      {starInPop.opacity > 0.1 && (
        <>
          <div style={{ position: 'absolute', left: s1.x - 22, top: s1.y + 22, opacity: starInPop.opacity }}>
            <Tex math="v_1^*" size={30} color={LAB.accent} />
          </div>
          <div style={{ position: 'absolute', left: s2.x - 16, top: s2.y + 22, opacity: starInPop.opacity }}>
            <Tex math="v_2^*" size={30} color={LAB.accent} />
          </div>
        </>
      )}
      {starOutPop.opacity > 0.1 && (
        <div style={{ position: 'absolute', left: s0.x + 28, top: s0.y - 18, opacity: starOutPop.opacity }}>
          <Tex math="v_0^*" size={34} color={LAB.gold} />
        </div>
      )}

      {/* Parallel edge callout once outer edges finish */}
      {leftEdgesT > 0.85 && (
        <div
          style={{
            position: 'absolute',
            left: 550,
            top: 4,
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 600,
            color: LAB.accent,
            opacity: easeOutCubic(prog(frame, dualOuterLeftF + 26, 14)),
            whiteSpace: 'nowrap',
          }}
        >
          平行边（允许！）
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 4. WHEEL GRAPH W_4 COLORING VISUALIZER — Lower Bound K_3 + Proper 3-Coloring
 * ============================================================================ */

export const WheelColoringViz: React.FC<{
  frame: number;
  enterF: number;
  k3StartF: number;
  colorV0F: number;
  colorGoldF: number;
  colorWhiteF: number;
}> = ({ frame, enterF, k3StartF, colorV0F, colorGoldF, colorWhiteF }) => {
  const baseT = easeOutQuart(prog(frame, enterF, 18));
  const k3T = easeOutCubic(prog(frame, k3StartF, 18));
  const k3Dim = easeOutCubic(prog(frame, colorV0F, 16));

  const v0Pop = anticipatePop(frame, colorV0F, 14, { alreadyVisible: true, dipScale: 0.92, overshootScale: 1.12 });
  const goldPop = anticipatePop(frame, colorGoldF, 14, { alreadyVisible: true, dipScale: 0.92, overshootScale: 1.12 });
  const whitePop = anticipatePop(frame, colorWhiteF, 14, { alreadyVisible: true, dipScale: 0.92, overshootScale: 1.12 });

  const c0 = { id: 'v0', tex: 'v_0', x: 440, y: 222 };
  const v1 = { id: 'v1', tex: 'v_1', x: 248, y: 80 };
  const v2 = { id: 'v2', tex: 'v_2', x: 632, y: 80 };
  const v3 = { id: 'v3', tex: 'v_3', x: 632, y: 364 };
  const v4 = { id: 'v4', tex: 'v_4', x: 248, y: 364 };

  const nodes = [c0, v1, v2, v3, v4];
  const edges = [
    [c0, v1], [c0, v2], [c0, v3], [c0, v4],
    [v1, v2], [v2, v3], [v3, v4], [v4, v1],
  ];

  const isK3Edge = (a: string, b: string) => {
    const s = new Set([a, b]);
    return (s.has('v0') && s.has('v1')) || (s.has('v0') && s.has('v2')) || (s.has('v1') && s.has('v2'));
  };

  const getColorStyle = (id: string) => {
    if (id === 'v0' && frame >= colorV0F) {
      return { bg: PAPER.accent, border: '#9E2B16', text: '#FFFFFF', tag: '色 1 · 红', pop: v0Pop };
    }
    if ((id === 'v1' || id === 'v3') && frame >= colorGoldF) {
      return { bg: '#E3B857', border: '#8D671A', text: '#171717', tag: '色 2 · 金', pop: goldPop };
    }
    if ((id === 'v2' || id === 'v4') && frame >= colorWhiteF) {
      return { bg: '#FFFFFF', border: PAPER.ink, text: PAPER.ink, tag: '色 3 · 白', pop: whitePop };
    }
    return {
      bg: PAPER.card,
      border: k3T > 0.2 && frame < colorV0F && ['v0', 'v1', 'v2'].includes(id) ? PAPER.accent : PAPER.ink,
      text: PAPER.ink,
      tag: null,
      pop: { scale: 1, y: 0, opacity: 1 },
    };
  };

  return (
    <div
      style={{
        position: 'relative',
        width: 880,
        height: 444,
        margin: '0 auto',
        opacity: baseT,
        transform: `translateY(${lerp(14, 0, baseT).toFixed(1)}px)`,
      }}
    >
      <svg
        width={880}
        height={444}
        viewBox="0 0 880 444"
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        {/* K_3 triangle highlight fill */}
        {k3T > 0.02 && (
          <polygon
            points={`${c0.x},${c0.y} ${v1.x},${v1.y} ${v2.x},${v2.y}`}
            fill="rgba(217, 68, 41, 0.14)"
            opacity={k3T * lerp(1, 0.28, k3Dim)}
          />
        )}

        {/* All 8 edges */}
        {edges.map(([u, v], idx) => {
          const hi = isK3Edge(u.id, v.id) && k3T > 0.05 && frame < colorV0F;
          return (
            <line
              key={idx}
              x1={u.x}
              y1={u.y}
              x2={v.x}
              y2={v.y}
              stroke={hi ? PAPER.accent : PAPER.ink}
              strokeWidth={hi ? 5.2 : 3.2}
              opacity={hi ? 0.96 : 0.72}
            />
          );
        })}
      </svg>

      {/* K_3 label inside upper triangle */}
      {k3T > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: 440 - 44,
            top: 112,
            width: 88,
            textAlign: 'center',
            opacity: k3T * lerp(1, 0.4, k3Dim),
          }}
        >
          <Tex math="K_3" size={38} color={PAPER.accent} />
        </div>
      )}

      {/* 5 vertices */}
      {nodes.map((n) => {
        const st = getColorStyle(n.id);
        const r = 34;
        return (
          <React.Fragment key={n.id}>
            <div
              style={{
                position: 'absolute',
                left: n.x - r,
                top: n.y - r,
                width: r * 2,
                height: r * 2,
                borderRadius: '50%',
                backgroundColor: st.bg,
                border: `3.5px solid ${st.border}`,
                boxShadow:
                  st.tag === '色 3 · 白'
                    ? '0 0 0 3px rgba(23,23,23,0.14)'
                    : '0 6px 16px rgba(23,23,23,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `translateY(${st.pop.y.toFixed(1)}px) scale(${st.pop.scale.toFixed(4)})`,
              }}
            >
              <Tex math={n.tex} size={32} color={st.text} />
            </div>

            {st.tag && (
              <div
                style={{
                  position: 'absolute',
                  left:
                    n.id === 'v1' || n.id === 'v4'
                      ? n.x - 146
                      : n.id === 'v2' || n.id === 'v3'
                      ? n.x + 48
                      : n.x + 46,
                  top: n.id === 'v0' ? n.y - 14 : n.y - 14,
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  fontWeight: 700,
                  color:
                    st.tag === '色 1 · 红'
                      ? PAPER.accent
                      : st.tag === '色 2 · 金'
                      ? '#8D671A'
                      : PAPER.ink,
                  whiteSpace: 'nowrap',
                }}
              >
                {st.tag}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
