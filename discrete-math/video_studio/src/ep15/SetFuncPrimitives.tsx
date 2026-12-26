import React from 'react';
import { FONT_MONO, FONT_SANS, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import {
  anticipatePop,
  clamp01,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import { HandCheck } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. VENN DIAGRAM 3 — Obsidian Lab 3-Circle Inclusion-Exclusion Visual
 *    Universe U = {1..210}, A_3 (70), A_5 (42), A_7 (30)
 * ============================================================================ */

export type VennMode =
  | 'idle'
  | 'counts'
  | 'outside'
  | 'union35'
  | 'carve7'
  | 'exact2';

export const VennDiagram3: React.FC<{
  frame: number;
  mode: VennMode;
  enterF?: number;
  carveStartF?: number;
  exact2StartF?: number;
}> = ({
  frame,
  mode,
  enterF = 0,
  carveStartF = 1110,
  exact2StartF = 1276,
}) => {
  const enterT = easeOutQuart(prog(frame, enterF, 22));
  const carveT =
    mode === 'carve7' ? easeOutQuart(prog(frame, carveStartF, 22)) : 0;
  const exactT =
    mode === 'exact2' ? easeOutQuart(prog(frame, exact2StartF, 20)) : 0;

  // Circle centers inside 540x390 viewBox
  const c3 = { x: 204, y: 152, r: 108 };
  const c5 = { x: 336, y: 152, r: 108 };
  const c7 = { x: 270, y: 248, r: 108 };

  const showNums = mode !== 'idle';
  const isOutside = mode === 'outside';
  const isUnion35 = mode === 'union35';
  const isCarve7 = mode === 'carve7';
  const isExact2 = mode === 'exact2';

  const regions: Array<{
    key: string;
    x: number;
    y: number;
    val: string;
    highlight: 'accent' | 'gold' | 'dim' | 'normal';
  }> = [
    {
      key: 'only3',
      x: 156,
      y: 132,
      val: '48',
      highlight: isCarve7 ? 'accent' : isUnion35 ? 'gold' : isExact2 || isOutside ? 'dim' : 'normal',
    },
    {
      key: 'only5',
      x: 384,
      y: 132,
      val: '24',
      highlight: isCarve7 ? 'accent' : isUnion35 ? 'gold' : isExact2 || isOutside ? 'dim' : 'normal',
    },
    {
      key: 'only7',
      x: 270,
      y: 306,
      val: '16',
      highlight: isCarve7 || isUnion35 || isExact2 || isOutside ? 'dim' : 'normal',
    },
    {
      key: 'only35',
      x: 270,
      y: 120,
      val: '12',
      highlight: isCarve7 ? 'accent' : isUnion35 || isExact2 ? 'gold' : isOutside ? 'dim' : 'normal',
    },
    {
      key: 'only37',
      x: 212,
      y: 218,
      val: '8',
      highlight: isExact2 ? 'gold' : isUnion35 ? 'gold' : isCarve7 || isOutside ? 'dim' : 'normal',
    },
    {
      key: 'only57',
      x: 328,
      y: 218,
      val: '4',
      highlight: isExact2 ? 'gold' : isUnion35 ? 'gold' : isCarve7 || isOutside ? 'dim' : 'normal',
    },
    {
      key: 'all357',
      x: 270,
      y: 186,
      val: '2',
      highlight: isExact2 ? 'accent' : isCarve7 || isOutside ? 'dim' : 'gold',
    },
  ];

  const colorFor = (h: 'accent' | 'gold' | 'dim' | 'normal') => {
    if (h === 'accent') return LAB.accent;
    if (h === 'gold') return LAB.gold;
    if (h === 'dim') return 'rgba(243, 239, 231, 0.26)';
    return LAB.ink;
  };

  return (
    <div
      style={{
        position: 'relative',
        width: 540,
        height: 390,
        opacity: enterT,
        transform: `translateY(${lerp(16, 0, enterT).toFixed(1)}px)`,
        flexShrink: 0,
      }}
    >
      <svg width={540} height={390} viewBox="0 0 540 390" style={{ display: 'block' }}>
        <defs>
          {/* Mask: outside all three circles */}
          <mask id="ep15-mask-outside">
            <rect x={8} y={8} width={524} height={374} rx={14} fill="white" />
            <circle cx={c3.x} cy={c3.y} r={c3.r} fill="black" />
            <circle cx={c5.x} cy={c5.y} r={c5.r} fill="black" />
            <circle cx={c7.x} cy={c7.y} r={c7.r} fill="black" />
          </mask>

          {/* Mask: exclude A7 */}
          <mask id="ep15-mask-no7">
            <rect x={0} y={0} width={540} height={390} fill="white" />
            <circle cx={c7.x} cy={c7.y} r={c7.r} fill="black" />
          </mask>

          {/* Clip paths for exact-2 pairwise lenses */}
          <clipPath id="ep15-clip-c3">
            <circle cx={c3.x} cy={c3.y} r={c3.r} />
          </clipPath>
          <clipPath id="ep15-clip-c5">
            <circle cx={c5.x} cy={c5.y} r={c5.r} />
          </clipPath>
          <mask id="ep15-mask-no3">
            <rect x={0} y={0} width={540} height={390} fill="white" />
            <circle cx={c3.x} cy={c3.y} r={c3.r} fill="black" />
          </mask>
          <mask id="ep15-mask-no5">
            <rect x={0} y={0} width={540} height={390} fill="white" />
            <circle cx={c5.x} cy={c5.y} r={c5.r} fill="black" />
          </mask>
        </defs>

        {/* Universe box U */}
        <rect
          x={8}
          y={8}
          width={524}
          height={374}
          rx={14}
          fill="rgba(243, 239, 231, 0.028)"
          stroke={isOutside ? LAB.accent : LAB.ruleStrong}
          strokeWidth={isOutside ? 2.2 : 1.4}
        />

        {/* Outside highlight for Q1 */}
        {isOutside && (
          <rect
            x={8}
            y={8}
            width={524}
            height={374}
            rx={14}
            fill="rgba(229, 75, 48, 0.16)"
            mask="url(#ep15-mask-outside)"
          />
        )}

        {/* Union A3 u A5 highlight (before carving A7) */}
        {isUnion35 && (
          <g>
            <circle cx={c3.x} cy={c3.y} r={c3.r} fill="rgba(215, 179, 108, 0.22)" />
            <circle cx={c5.x} cy={c5.y} r={c5.r} fill="rgba(215, 179, 108, 0.22)" />
          </g>
        )}

        {/* Carved (A3 u A5) - A7 highlight */}
        {isCarve7 && (
          <g>
            <g mask="url(#ep15-mask-no7)">
              <circle
                cx={c3.x}
                cy={c3.y}
                r={c3.r}
                fill={`rgba(229, 75, 48, ${(0.18 + 0.14 * carveT).toFixed(3)})`}
              />
              <circle
                cx={c5.x}
                cy={c5.y}
                r={c5.r}
                fill={`rgba(229, 75, 48, ${(0.18 + 0.14 * carveT).toFixed(3)})`}
              />
            </g>
            {/* Darken carved-out A7 disc */}
            <circle
              cx={c7.x}
              cy={c7.y}
              r={c7.r}
              fill={`rgba(11, 12, 15, ${(0.68 * carveT).toFixed(3)})`}
            />
          </g>
        )}

        {/* Exact-2 lenses: (A3 n A5)-A7, (A3 n A7)-A5, (A5 n A7)-A3 */}
        {isExact2 && (
          <g opacity={0.4 + 0.6 * exactT}>
            <g clipPath="url(#ep15-clip-c3)" mask="url(#ep15-mask-no7)">
              <circle cx={c5.x} cy={c5.y} r={c5.r} fill="rgba(215, 179, 108, 0.34)" />
            </g>
            <g clipPath="url(#ep15-clip-c3)" mask="url(#ep15-mask-no5)">
              <circle cx={c7.x} cy={c7.y} r={c7.r} fill="rgba(215, 179, 108, 0.34)" />
            </g>
            <g clipPath="url(#ep15-clip-c5)" mask="url(#ep15-mask-no3)">
              <circle cx={c7.x} cy={c7.y} r={c7.r} fill="rgba(215, 179, 108, 0.34)" />
            </g>
          </g>
        )}

        {/* Base circle strokes */}
        <circle
          cx={c3.x}
          cy={c3.y}
          r={c3.r}
          fill="none"
          stroke={isUnion35 || isCarve7 ? LAB.gold : 'rgba(243, 239, 231, 0.56)'}
          strokeWidth={isUnion35 || isCarve7 ? 2.6 : 2}
        />
        <circle
          cx={c5.x}
          cy={c5.y}
          r={c5.r}
          fill="none"
          stroke={isUnion35 || isCarve7 ? LAB.gold : 'rgba(243, 239, 231, 0.56)'}
          strokeWidth={isUnion35 || isCarve7 ? 2.6 : 2}
        />
        <circle
          cx={c7.x}
          cy={c7.y}
          r={c7.r}
          fill="none"
          stroke={isCarve7 ? LAB.accent : 'rgba(243, 239, 231, 0.52)'}
          strokeWidth={isCarve7 ? 2.8 : 2}
          strokeDasharray={isCarve7 ? '8 6' : undefined}
        />

        {/* Center cross-out ring when explaining exact-2 minus 3x center */}
        {isExact2 && (
          <circle
            cx={270}
            cy={186}
            r={22}
            fill="rgba(229, 75, 48, 0.22)"
            stroke={LAB.accent}
            strokeWidth={2.2}
          />
        )}

        {/* Region numbers */}
        {showNums &&
          regions.map((r) => (
            <text
              key={r.key}
              x={r.x}
              y={r.y + 8}
              textAnchor="middle"
              fontFamily={FONT_MONO}
              fontSize={r.key === 'all357' ? 24 : 23}
              fontWeight={700}
              fill={colorFor(r.highlight)}
            >
              {r.val}
            </text>
          ))}

        {/* Outside count 96 */}
        {isOutside && (
          <g>
            <rect
              x={424}
              y={322}
              width={86}
              height={42}
              rx={8}
              fill="rgba(229, 75, 48, 0.22)"
              stroke={LAB.accent}
              strokeWidth={1.8}
            />
            <text
              x={467}
              y={351}
              textAnchor="middle"
              fontFamily={FONT_MONO}
              fontSize={24}
              fontWeight={700}
              fill={LAB.accent}
            >
              96
            </text>
          </g>
        )}
      </svg>

      {/* Crisp KaTeX set labels positioned outside circle arcs */}
      <div style={{ position: 'absolute', left: 26, top: 20 }}>
        <Tex math="U\,(210)" size={24} color={LAB.muted} />
      </div>
      <div style={{ position: 'absolute', left: 76, top: 60 }}>
        <Tex math="A_3" size={28} color={isUnion35 || isCarve7 ? LAB.gold : LAB.ink} />
      </div>
      <div style={{ position: 'absolute', right: 74, top: 60 }}>
        <Tex math="A_5" size={28} color={isUnion35 || isCarve7 ? LAB.gold : LAB.ink} />
      </div>
      <div style={{ position: 'absolute', left: 374, bottom: 24 }}>
        <Tex math="A_7" size={28} color={isCarve7 ? LAB.accent : LAB.ink} />
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. COMP PIPELINE — Left-Composition 2-Machine Horizontal Flow (Warm Paper)
 * ============================================================================ */

export const CompPipeline: React.FC<{
  frame: number;
  enterF: number;
  step1F: number;
  step2F: number;
  titleTex: string;
  firstMachine: { name: string; ruleTex: string; outTex: string };
  secondMachine: { name: string; ruleTex: string; outTex: string };
  highlightAccent?: boolean;
}> = ({
  frame,
  enterF,
  step1F,
  step2F,
  titleTex,
  firstMachine,
  secondMachine,
  highlightAccent = false,
}) => {
  const enterT = easeOutQuart(prog(frame, enterF, 18));
  const s1T = easeOutCubic(prog(frame, step1F, 16));
  const s2T = easeOutCubic(prog(frame, step2F, 16));
  const s1Pop = anticipatePop(frame, step1F, 14, { alreadyVisible: true, overshootScale: 1.05 });
  const s2Pop = anticipatePop(frame, step2F, 14, { alreadyVisible: true, overshootScale: 1.05 });

  if (frame < enterF - 4) return null;

  return (
    <div
      style={{
        padding: '20px 24px',
        borderRadius: 12,
        backgroundColor: PAPER.card,
        border: highlightAccent
          ? `1.8px solid ${PAPER.accent}`
          : `1.2px solid ${PAPER.ruleStrong}`,
        opacity: enterT,
        transform: `translateY(${lerp(18, 0, enterT).toFixed(1)}px)`,
      }}
    >
      {/* Top row: composition name + final result */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 18,
          gap: 12,
        }}
      >
        <Tex math={titleTex} size={32} color={highlightAccent ? PAPER.accent : PAPER.ink} />
        <div
          style={{
            opacity: s2T,
            transform: `translateY(${lerp(6, 0, s2T).toFixed(1)}px)`,
          }}
        >
          <Tex
            math={`= ${secondMachine.outTex}`}
            size={34}
            color={highlightAccent ? PAPER.accent : PAPER.ink}
          />
        </div>
      </div>

      {/* Horizontal 3-node pipeline: x -> [Machine 1] -> mid -> [Machine 2] -> final */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        {/* Input x */}
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 10,
            border: `1.5px solid ${PAPER.ruleStrong}`,
            backgroundColor: PAPER.bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Tex math="x" size={32} color={PAPER.ink} />
        </div>

        <PipelineArrow progress={s1T} active={frame >= step1F} />

        {/* Machine 1 */}
        <div
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: 10,
            border:
              frame >= step1F
                ? `2px solid ${PAPER.accent}`
                : `1.2px solid ${PAPER.ruleStrong}`,
            backgroundColor:
              frame >= step1F ? 'rgba(217, 68, 41, 0.06)' : PAPER.bg,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            transform: `scale(${s1Pop.scale.toFixed(4)})`,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontSize: 19, fontWeight: 700, color: PAPER.accent }}>
            ① 先过 {firstMachine.name}
          </div>
          <Tex math={firstMachine.outTex} size={27} color={PAPER.ink} />
        </div>

        <PipelineArrow progress={s2T} active={frame >= step2F} />

        {/* Machine 2 */}
        <div
          style={{
            flex: 1.25,
            padding: '10px 14px',
            borderRadius: 10,
            border:
              frame >= step2F
                ? `2px solid ${PAPER.ink}`
                : `1.2px solid ${PAPER.ruleStrong}`,
            backgroundColor:
              frame >= step2F ? 'rgba(23, 23, 23, 0.05)' : PAPER.bg,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            opacity: 0.35 + 0.65 * s2T,
            transform: `scale(${s2Pop.scale.toFixed(4)})`,
          }}
        >
          <div style={{ fontFamily: FONT_SANS, fontSize: 19, fontWeight: 700, color: PAPER.muted }}>
            ② 再过 {secondMachine.name}
          </div>
          <Tex math={secondMachine.ruleTex} size={26} color={PAPER.ink} />
        </div>
      </div>
    </div>
  );
};

const PipelineArrow: React.FC<{ progress: number; active: boolean }> = ({
  progress,
  active,
}) => {
  const p = clamp01(progress);
  return (
    <svg width={42} height={24} viewBox="0 0 42 24" style={{ flexShrink: 0 }}>
      <line
        x1={2}
        y1={12}
        x2={34}
        y2={12}
        stroke={PAPER.ruleStrong}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      {active && (
        <line
          x1={2}
          y1={12}
          x2={2 + 32 * p}
          y2={12}
          stroke={PAPER.accent}
          strokeWidth={3}
          strokeLinecap="round"
        />
      )}
      <path
        d="M 28 6 L 37 12 L 28 18"
        fill="none"
        stroke={active && p > 0.7 ? PAPER.accent : PAPER.ruleStrong}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/* ============================================================================
 * 3. PROOF LINE — Derivation Step with Optional Right-Side Reason Tag
 * ============================================================================ */

export const ProofLine: React.FC<{
  surface: SurfaceName;
  frame: number;
  enterF: number;
  prefixTex?: string;
  math: string;
  mathSize?: number;
  reason?: string;
  accent?: boolean;
  checkF?: number;
}> = ({
  surface,
  frame,
  enterF,
  prefixTex,
  math,
  mathSize = 31,
  reason,
  accent = false,
  checkF,
}) => {
  const t = easeOutQuart(prog(frame, enterF, 16));
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const acc = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.rule : LAB.rule;

  if (frame < enterF - 2) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        padding: '15px 20px',
        borderRadius: 10,
        border: accent
          ? `1.6px solid ${acc}`
          : `1px solid ${rule}`,
        backgroundColor: accent
          ? isPaper
            ? 'rgba(217, 68, 41, 0.06)'
            : 'rgba(229, 75, 48, 0.10)'
          : isPaper
          ? PAPER.card
          : 'rgba(243, 239, 231, 0.035)',
        opacity: t,
        transform: `translateY(${lerp(14, 0, t).toFixed(1)}px)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        {prefixTex && (
          <Tex math={prefixTex} size={mathSize} color={acc} />
        )}
        <Tex math={math} size={mathSize} color={accent ? acc : ink} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        {reason && (
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 600,
              color: isPaper ? acc : LAB.gold,
              whiteSpace: 'nowrap',
            }}
          >
            {reason}
          </span>
        )}
        {checkF !== undefined && frame >= checkF && (
          <HandCheck size={30} frame={frame} startF={checkF} durF={12} color={acc} />
        )}
      </div>
    </div>
  );
};
