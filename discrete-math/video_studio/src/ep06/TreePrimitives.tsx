import React from 'react';
import { FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, clamp01, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCheck, HandCross } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. MINI TREE VS CYCLE — S01 Hook visual anchor ("连通无圈 vs 成圈")
 * ============================================================================ */

export const MiniTreeVsCycle: React.FC<{
  frame: number;
  treeEnterF: number;
  cycleEnterF: number;
}> = ({ frame, treeEnterF, cycleEnterF }) => {
  const tTree = easeOutQuart(prog(frame, treeEnterF, 18));
  const tCycle = easeOutQuart(prog(frame, cycleEnterF, 18));

  const nodes = [
    { id: 'a', x: 70, y: 120 },
    { id: 'b', x: 168, y: 54 },
    { id: 'c', x: 168, y: 186 },
    { id: 'd', x: 274, y: 54 },
    { id: 'e', x: 274, y: 186 },
  ];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const treeEdges = [
    ['a', 'b'],
    ['a', 'c'],
    ['b', 'd'],
    ['c', 'e'],
  ];
  const cycleExtraEdge: [string, string] = ['b', 'c'];

  const renderGraph = (withCycle: boolean, revealF: number) => {
    const extraT = withCycle ? easeOutCubic(prog(frame, revealF + 16, 16)) : 0;
    return (
      <svg width={344} height={240} viewBox="0 0 344 240" style={{ overflow: 'visible' }}>
        {withCycle && extraT > 0.05 && (
          <polygon
            points="70,120 168,54 168,186"
            fill="rgba(217, 68, 41, 0.12)"
            opacity={extraT}
          />
        )}
        {treeEdges.map(([u, v], idx) => {
          const a = nodeMap.get(u)!;
          const b = nodeMap.get(v)!;
          const drawT = easeOutCubic(prog(frame, revealF + idx * 4, 14));
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const isInCycle = withCycle && (u === 'a' && (v === 'b' || v === 'c'));
          return (
            <line
              key={`${u}-${v}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={isInCycle && extraT > 0.3 ? PAPER.accent : PAPER.ink}
              strokeWidth={isInCycle && extraT > 0.3 ? 3.8 : 3.2}
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - drawT)}
            />
          );
        })}
        {withCycle && extraT > 0.01 && (() => {
          const a = nodeMap.get(cycleExtraEdge[0])!;
          const b = nodeMap.get(cycleExtraEdge[1])!;
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          return (
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={PAPER.accent}
              strokeWidth={4.2}
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - extraT)}
            />
          );
        })()}
        {nodes.map((n) => (
          <circle
            key={n.id}
            cx={n.x}
            cy={n.y}
            r={14}
            fill={PAPER.card}
            stroke={withCycle && ['a', 'b', 'c'].includes(n.id) && extraT > 0.3 ? PAPER.accent : PAPER.ink}
            strokeWidth={3}
          />
        ))}
      </svg>
    );
  };

  return (
    <div style={{ display: 'flex', gap: 36, alignItems: 'stretch' }}>
      {/* Left: Valid Tree */}
      <div
        style={{
          flex: 1,
          padding: '26px 24px 24px',
          borderRadius: 14,
          backgroundColor: PAPER.card,
          border: `1.5px solid ${PAPER.ruleStrong}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: tTree,
          transform: `translateY(${lerp(18, 0, tTree).toFixed(1)}px)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
            无向树
          </span>
          <HandCheck size={34} frame={frame} startF={treeEnterF + 18} durF={12} color={PAPER.accent} />
        </div>
        <div style={{ marginTop: 8 }}>{renderGraph(false, treeEnterF)}</div>
        <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: PAPER.muted }}>
          连通且无圈 · <Tex math="5\text{ 点 }4\text{ 边}" size={26} color={PAPER.accent} />
        </div>
      </div>

      {/* Right: Has Cycle */}
      <div
        style={{
          flex: 1,
          padding: '26px 24px 24px',
          borderRadius: 14,
          backgroundColor: PAPER.card,
          border: `1.5px solid rgba(217, 68, 41, 0.35)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: tCycle,
          transform: `translateY(${lerp(18, 0, tCycle).toFixed(1)}px)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.accent }}>
            绕成圈了
          </span>
          <HandCross size={32} frame={frame} startF={cycleEnterF + 24} durF={12} color={PAPER.accent} />
        </div>
        <div style={{ marginTop: 8 }}>{renderGraph(true, cycleEnterF)}</div>
        <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: PAPER.accent }}>
          多 1 条边成圈 · 不是树
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. KRUSKAL 5-NODE 7-EDGE PLANAR WEIGHTED GRAPH (zero edge crossings!)
 * ============================================================================ */

export interface KruskalStepTiming {
  e1F: number; // (v1, v2) w=1
  e2F: number; // (v2, v3) w=2
  e3WarnF: number; // (v1, v3) w=3 triangle cycle highlight
  e3CrossF: number; // (v1, v3) w=3 HandCross skip
  e4F: number; // (v3, v4) w=4
  e5F: number; // (v2, v5) w=5
  doneF: number; // dim unused e6, e7
}

interface KNode {
  id: string;
  labelTex: string;
  x: number;
  y: number;
}

interface KEdge {
  id: string;
  u: string;
  v: string;
  w: number;
  lx: number; // weight pill offset from midpoint x
  ly: number; // weight pill offset from midpoint y
}

const KRUSKAL_NODES: KNode[] = [
  { id: 'v1', labelTex: 'v_1', x: 130, y: 215 },
  { id: 'v2', labelTex: 'v_2', x: 380, y: 74 },
  { id: 'v3', labelTex: 'v_3', x: 380, y: 254 },
  { id: 'v4', labelTex: 'v_4', x: 525, y: 396 },
  { id: 'v5', labelTex: 'v_5', x: 750, y: 128 },
];

const KRUSKAL_EDGES: KEdge[] = [
  { id: 'e1', u: 'v1', v: 'v2', w: 1, lx: -24, ly: -22 },
  { id: 'e2', u: 'v2', v: 'v3', w: 2, lx: 28, ly: 0 },
  { id: 'e3', u: 'v1', v: 'v3', w: 3, lx: -28, ly: 28 },
  { id: 'e4', u: 'v3', v: 'v4', w: 4, lx: 26, ly: -16 },
  { id: 'e5', u: 'v2', v: 'v5', w: 5, lx: 4, ly: -26 },
  { id: 'e6', u: 'v4', v: 'v5', w: 6, lx: 26, ly: 14 },
  { id: 'e7', u: 'v1', v: 'v4', w: 7, lx: -20, ly: 24 },
];

export const KruskalGraph: React.FC<{
  frame: number;
  enterStartF: number;
  timing: KruskalStepTiming;
}> = ({ frame, enterStartF, timing }) => {
  const baseIn = easeOutQuart(prog(frame, enterStartF, 18));
  const nodeMap = new Map(KRUSKAL_NODES.map((n) => [n.id, n]));
  const W = 880;
  const H = 468;
  const R = 34;

  const isChosen = (id: string) =>
    (id === 'e1' && frame >= timing.e1F) ||
    (id === 'e2' && frame >= timing.e2F) ||
    (id === 'e4' && frame >= timing.e4F) ||
    (id === 'e5' && frame >= timing.e5F);

  const chosenStartF = (id: string) =>
    id === 'e1'
      ? timing.e1F
      : id === 'e2'
      ? timing.e2F
      : id === 'e4'
      ? timing.e4F
      : id === 'e5'
      ? timing.e5F
      : 99999;

  const cycleHighlightActive = frame >= timing.e3WarnF && frame < timing.e4F;
  const e3Skipped = frame >= timing.e3CrossF;
  const dimUnused = frame >= timing.doneF;

  const cycleFillOp = cycleHighlightActive
    ? easeOutCubic(prog(frame, timing.e3WarnF, 14)) * 0.15
    : 0;

  const v1 = nodeMap.get('v1')!;
  const v2 = nodeMap.get('v2')!;
  const v3 = nodeMap.get('v3')!;
  const e3MidX = (v1.x + v3.x) / 2;
  const e3MidY = (v1.y + v3.y) / 2;

  return (
    <div
      style={{
        position: 'relative',
        width: W,
        height: H,
        margin: '0 auto',
        opacity: baseIn,
        transform: `translateY(${lerp(16, 0, baseIn).toFixed(1)}px)`,
      }}
    >
      {/* Layer 1: SVG Edges + Cycle Triangle Warning */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', inset: 0, overflow: 'visible', zIndex: 1 }}
      >
        {cycleFillOp > 0.005 && (
          <polygon
            points={`${v1.x},${v1.y} ${v2.x},${v2.y} ${v3.x},${v3.y}`}
            fill={PAPER.accent}
            opacity={cycleFillOp}
          />
        )}

        {KRUSKAL_EDGES.map((e) => {
          const a = nodeMap.get(e.u)!;
          const b = nodeMap.get(e.v)!;
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const chosen = isChosen(e.id);
          const cT = chosen ? easeOutCubic(prog(frame, chosenStartF(e.id), 14)) : 0;
          const isE3 = e.id === 'e3';
          const isUnused = e.id === 'e6' || e.id === 'e7';

          const baseStroke =
            isUnused && dimUnused
              ? 'rgba(23, 23, 23, 0.14)'
              : isE3 && e3Skipped
              ? 'rgba(217, 68, 41, 0.28)'
              : 'rgba(23, 23, 23, 0.30)';

          return (
            <g key={e.id}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={baseStroke}
                strokeWidth={2.8}
                strokeDasharray={isE3 && (cycleHighlightActive || e3Skipped) ? '10 8' : undefined}
                strokeLinecap="round"
              />
              {/* Warning flash on edge 3 before/during skip */}
              {isE3 && cycleHighlightActive && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={PAPER.accent}
                  strokeWidth={5.2}
                  strokeDasharray="11 8"
                  strokeLinecap="round"
                  opacity={e3Skipped ? 0.48 : 0.92}
                />
              )}
              {/* Chosen MST edge animated stroke */}
              {chosen && cT > 0.01 && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={PAPER.accent}
                  strokeWidth={5.6}
                  strokeLinecap="round"
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - cT)}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Layer 2: Edge weight badges (solid background so lines NEVER pierce text) */}
      {KRUSKAL_EDGES.map((e) => {
        const a = nodeMap.get(e.u)!;
        const b = nodeMap.get(e.v)!;
        const mx = (a.x + b.x) / 2 + e.lx;
        const my = (a.y + b.y) / 2 + e.ly;
        const chosen = isChosen(e.id);
        const isE3 = e.id === 'e3';
        const isUnused = e.id === 'e6' || e.id === 'e7';
        const pop = chosen
          ? anticipatePop(frame, chosenStartF(e.id), 12, {
              alreadyVisible: true,
              dipScale: 0.92,
              overshootScale: 1.14,
              crouchY: 2,
            })
          : { scale: 1, y: 0, opacity: 1 };

        const bg = chosen
          ? PAPER.accent
          : isE3 && cycleHighlightActive
          ? '#FCEAE5'
          : PAPER.bg;
        const border = chosen
          ? `2px solid ${PAPER.accent}`
          : isE3 && (cycleHighlightActive || e3Skipped)
          ? `2px dashed ${PAPER.accent}`
          : `1.5px solid ${isUnused && dimUnused ? 'rgba(23,23,23,0.14)' : PAPER.ruleStrong}`;
        const textColor = chosen
          ? '#FFFFFF'
          : isE3 && (cycleHighlightActive || e3Skipped)
          ? PAPER.accent
          : isUnused && dimUnused
          ? PAPER.soft
          : PAPER.ink;

        return (
          <div
            key={`w-${e.id}`}
            style={{
              position: 'absolute',
              left: mx - 20,
              top: my - 20,
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: bg,
              border,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 3,
              opacity: isUnused && dimUnused ? 0.42 : isE3 && e3Skipped ? 0.65 : 1,
              transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
            }}
          >
            <Tex math={String(e.w)} size={28} color={textColor} />
          </div>
        );
      })}

      {/* Cycle warning HandCross cleanly separated on edge 3 */}
      {e3Skipped && (
        <div
          style={{
            position: 'absolute',
            left: e3MidX + 2,
            top: e3MidY - 22,
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <HandCross size={46} frame={frame} startF={timing.e3CrossF} durF={12} color={PAPER.accent} strokeWidth={5.2} />
        </div>
      )}

      {/* Cycle callout label inside triangle during warning */}
      {cycleHighlightActive && (
        <div
          style={{
            position: 'absolute',
            left: 222,
            top: 158,
            padding: '4px 12px',
            borderRadius: 8,
            backgroundColor: '#FCEAE5',
            border: `1.5px solid ${PAPER.accent}`,
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 700,
            color: PAPER.accent,
            zIndex: 4,
            opacity: easeOutCubic(prog(frame, timing.e3WarnF + 4, 10)),
          }}
        >
          成圈！跳过
        </div>
      )}

      {/* Layer 3: Solid-filled circular vertex medallions */}
      {KRUSKAL_NODES.map((n) => {
        const active =
          (n.id === 'v1' && frame >= timing.e1F) ||
          (n.id === 'v2' && frame >= timing.e1F) ||
          (n.id === 'v3' && frame >= timing.e2F) ||
          (n.id === 'v4' && frame >= timing.e4F) ||
          (n.id === 'v5' && frame >= timing.e5F);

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
              backgroundColor: active ? '#FCEAE5' : PAPER.card,
              border: active ? `3.2px solid ${PAPER.accent}` : `2.2px solid rgba(23,23,23,0.62)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              zIndex: 5,
            }}
          >
            <Tex math={n.labelTex} size={32} color={active ? PAPER.accent : PAPER.ink} />
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 3. HUFFMAN 5-WEIGHT BINARY TREE ({2, 3, 5, 7, 13})
 *    Bottom-up 4-step growth animation + Left=0 / Right=1 labels + Internal-Sum Mode
 * ============================================================================ */

export interface HuffmanTiming {
  /** Frame when initial 5 leaves appear */
  leavesF: number;
  /** Step 1: 2 + 3 -> 5 */
  step1F: number;
  /** Step 2: 5 + 5 -> 10 */
  step2F: number;
  /** Step 3: 7 + 10 -> 17 */
  step3F: number;
  /** Step 4: 13 + 17 -> 30 */
  step4F: number;
  /** Frame when 0/1 branch labels appear */
  bitsF: number;
  /** Frame when leaf prefix codes appear below leaves */
  codesF: number;
}

interface HNode {
  id: string;
  w: number;
  x: number;
  y: number;
  isLeaf: boolean;
  appearStep: 0 | 1 | 2 | 3 | 4;
  code?: string;
}

interface HEdge {
  parent: string;
  child: string;
  bit: '0' | '1';
  appearStep: 1 | 2 | 3 | 4;
}

const HUFFMAN_NODES: HNode[] = [
  { id: 'n30', w: 30, x: 280, y: 46, isLeaf: false, appearStep: 4 },
  { id: 'l13', w: 13, x: 120, y: 146, isLeaf: true, appearStep: 0, code: '0' },
  { id: 'n17', w: 17, x: 440, y: 146, isLeaf: false, appearStep: 3 },
  { id: 'l7', w: 7, x: 286, y: 248, isLeaf: true, appearStep: 0, code: '10' },
  { id: 'n10', w: 10, x: 594, y: 248, isLeaf: false, appearStep: 2 },
  { id: 'l5', w: 5, x: 452, y: 350, isLeaf: true, appearStep: 0, code: '110' },
  { id: 'n5', w: 5, x: 726, y: 350, isLeaf: false, appearStep: 1 },
  { id: 'l2', w: 2, x: 642, y: 450, isLeaf: true, appearStep: 0, code: '1110' },
  { id: 'l3', w: 3, x: 810, y: 450, isLeaf: true, appearStep: 0, code: '1111' },
];

const HUFFMAN_EDGES: HEdge[] = [
  { parent: 'n5', child: 'l2', bit: '0', appearStep: 1 },
  { parent: 'n5', child: 'l3', bit: '1', appearStep: 1 },
  { parent: 'n10', child: 'l5', bit: '0', appearStep: 2 },
  { parent: 'n10', child: 'n5', bit: '1', appearStep: 2 },
  { parent: 'n17', child: 'l7', bit: '0', appearStep: 3 },
  { parent: 'n17', child: 'n10', bit: '1', appearStep: 3 },
  { parent: 'n30', child: 'l13', bit: '0', appearStep: 4 },
  { parent: 'n30', child: 'n17', bit: '1', appearStep: 4 },
];

export const HuffmanTreeDiagram: React.FC<{
  surface: SurfaceName;
  frame: number;
  timing?: HuffmanTiming;
  /** If true, renders completed tree immediately (for S05 verification scene) */
  staticComplete?: boolean;
  /** Highlight mode in S05: 'leaves' highlights leaves, 'internals' highlights internal nodes 5,10,17,30 */
  highlightMode?: 'none' | 'leaves' | 'internals';
  scale?: number;
}> = ({
  surface,
  frame,
  timing,
  staticComplete = false,
  highlightMode = 'none',
  scale = 1,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const gold = isPaper ? '#9E6E1E' : LAB.gold;

  const nodeMap = new Map(HUFFMAN_NODES.map((n) => [n.id, n]));
  const W = 890;
  const H = 532;
  const R = 31;

  const stepStartF = (step: 0 | 1 | 2 | 3 | 4): number => {
    if (staticComplete || !timing) return 0;
    if (step === 0) return timing.leavesF;
    if (step === 1) return timing.step1F;
    if (step === 2) return timing.step2F;
    if (step === 3) return timing.step3F;
    return timing.step4F;
  };

  const bitsT = staticComplete
    ? 1
    : timing
    ? easeOutCubic(prog(frame, timing.bitsF, 16))
    : 0;

  const codesT = staticComplete
    ? 1
    : timing
    ? easeOutCubic(prog(frame, timing.codesF, 18))
    : 0;

  const activeBuildStep =
    staticComplete || !timing
      ? 0
      : frame >= timing.step4F && frame < timing.bitsF
      ? 4
      : frame >= timing.step3F && frame < timing.step4F
      ? 3
      : frame >= timing.step2F && frame < timing.step3F
      ? 2
      : frame >= timing.step1F && frame < timing.step2F
      ? 1
      : 0;

  return (
    <div
      style={{
        position: 'relative',
        width: W * scale,
        height: H * scale,
        margin: '0 auto',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: W,
          height: H,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          transformOrigin: 'top left',
        }}
      >
        {/* Layer 1: Tree Edges */}
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: 'absolute', inset: 0, overflow: 'visible', zIndex: 1 }}
        >
          {HUFFMAN_EDGES.map((e) => {
            const p = nodeMap.get(e.parent)!;
            const c = nodeMap.get(e.child)!;
            const sf = stepStartF(e.appearStep);
            const drawT = staticComplete ? 1 : easeOutCubic(prog(frame, sf, 16));
            if (drawT <= 0.01) return null;
            const len = Math.hypot(p.x - c.x, p.y - c.y);
            const isActiveEdge = activeBuildStep === e.appearStep;
            const stroke = isActiveEdge
              ? accent
              : isPaper
              ? 'rgba(23, 23, 23, 0.36)'
              : 'rgba(243, 239, 231, 0.36)';
            return (
              <line
                key={`${e.parent}-${e.child}`}
                x1={c.x}
                y1={c.y}
                x2={p.x}
                y2={p.y}
                stroke={stroke}
                strokeWidth={isActiveEdge ? 4.2 : 2.8}
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - drawT)}
              />
            );
          })}
        </svg>

        {/* Layer 2: 0 / 1 Branch Labels */}
        {bitsT > 0.01 &&
          HUFFMAN_EDGES.map((e) => {
            const p = nodeMap.get(e.parent)!;
            const c = nodeMap.get(e.child)!;
            const mx = (p.x + c.x) / 2 + (e.bit === '0' ? -24 : 24);
            const my = (p.y + c.y) / 2 - 4;
            const col = e.bit === '0' ? gold : accent;
            return (
              <div
                key={`b-${e.parent}-${e.child}`}
                style={{
                  position: 'absolute',
                  left: mx - 14,
                  top: my - 14,
                  width: 28,
                  height: 28,
                  borderRadius: 7,
                  backgroundColor: isPaper ? PAPER.bg : LAB.bg,
                  border: `1.5px solid ${col}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 700,
                  color: col,
                  opacity: bitsT,
                  zIndex: 3,
                }}
              >
                {e.bit}
              </div>
            );
          })}

        {/* Layer 3: Nodes (Internal = Circle, Leaf = Rounded Square) */}
        {HUFFMAN_NODES.map((n) => {
          const sf = stepStartF(n.appearStep);
          const pop = staticComplete
            ? { scale: 1, y: 0, opacity: 1 }
            : anticipatePop(frame, sf, 14, {
                dipScale: 0.9,
                overshootScale: 1.1,
                crouchY: 3,
              });
          if (pop.opacity <= 0.01) return null;

          const isInternalAccent =
            (!n.isLeaf && activeBuildStep === n.appearStep) ||
            (!n.isLeaf && highlightMode === 'internals');
          const isLeafAccent = n.isLeaf && highlightMode === 'leaves';

          const bg = isInternalAccent
            ? isPaper
              ? '#FCEAE5'
              : '#2E1410'
            : isLeafAccent
            ? isPaper
              ? '#F7EFE0'
              : '#251E12'
            : n.isLeaf
            ? isPaper
              ? PAPER.card
              : '#191C24'
            : isPaper
            ? '#F7EFE0'
            : '#1C1914';

          const borderColor = isInternalAccent
            ? accent
            : isLeafAccent
            ? gold
            : n.isLeaf
            ? isPaper
              ? 'rgba(23,23,23,0.62)'
              : 'rgba(243,239,231,0.58)'
            : gold;

          const textColor = isInternalAccent
            ? accent
            : isLeafAccent
            ? gold
            : n.isLeaf
            ? ink
            : gold;

          const dim =
            (highlightMode === 'internals' && n.isLeaf) ||
            (highlightMode === 'leaves' && !n.isLeaf);

          return (
            <React.Fragment key={n.id}>
              <div
                style={{
                  position: 'absolute',
                  left: n.x - R,
                  top: n.y - R,
                  width: R * 2,
                  height: R * 2,
                  borderRadius: n.isLeaf ? 12 : '50%',
                  backgroundColor: bg,
                  border: `${isInternalAccent || isLeafAccent ? 3.2 : 2.2}px solid ${borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxSizing: 'border-box',
                  opacity: clamp01(pop.opacity * (dim ? 0.45 : 1)),
                  transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
                  zIndex: 4,
                }}
              >
                <Tex math={String(n.w)} size={32} color={textColor} />
              </div>

              {/* Leaf prefix code tag right below each leaf */}
              {n.isLeaf && n.code && codesT > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    left: n.x - 44,
                    top: n.y + R + 10,
                    width: 88,
                    textAlign: 'center',
                    fontFamily: FONT_MONO,
                    fontSize: 23,
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: isLeafAccent ? accent : muted,
                    opacity: clamp01(codesT * (dim ? 0.5 : 1)),
                    zIndex: 5,
                  }}
                >
                  {n.code}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
