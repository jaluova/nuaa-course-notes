import React from 'react';
import { Tex } from '../ep01/MathPrimitives';
import { FONT_MONO, FONT_SANS, LAB, PAPER } from '../vibe/tokens';
import { clamp01, easeInOutCubic, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';

/* ============================================================================
 * 1. ZIPPER NUMBER LINE — S02: N = {0,1,2,...} -> Z via alternating zipper arcs
 *    0->0, 1->1, 2->-1, 3->2, 4->-2, 5->3, 6->-3
 *    Even branch (<= 0): LAB.accent (vermilion)
 *    Odd branch  (>  0): LAB.gold   (warm gold)
 * ============================================================================ */

const ZIPPER_PAIRS: Array<{ n: number; k: number; isEven: boolean; startF: number }> = [
  { n: 0, k: 0, isEven: true, startF: 506 },
  { n: 1, k: 1, isEven: false, startF: 554 },
  { n: 2, k: -1, isEven: true, startF: 602 },
  { n: 3, k: 2, isEven: false, startF: 652 },
  { n: 4, k: -2, isEven: true, startF: 694 },
  { n: 5, k: 3, isEven: false, startF: 736 },
  { n: 6, k: -3, isEven: true, startF: 770 },
];

export const ZipperNumberLine: React.FC<{
  frame: number;
  revealNF?: number;
  revealZF?: number;
  highlightBranch?: 'none' | 'even' | 'odd' | 'both';
}> = ({ frame, revealNF = 195, revealZF = 415, highlightBranch = 'none' }) => {
  const W = 928;
  const H = 312;

  // Top row N: 0..6 evenly placed
  const nX = (n: number) => 114 + n * 116;
  const topY = 54;

  // Bottom row Z: -3..3 centered
  const zVals = [-3, -2, -1, 0, 1, 2, 3];
  const zX = (k: number) => 464 + k * 116;
  const botY = 250;

  const nRowT = easeOutQuart(prog(frame, revealNF, 22));
  const zRowT = easeOutQuart(prog(frame, revealZF, 22));

  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible', display: 'block' }}>
        {/* Top label N */}
        <g opacity={nRowT}>
          <text
            x={16}
            y={topY + 7}
            fill={LAB.muted}
            fontFamily={FONT_MONO}
            fontSize={24}
            fontWeight={700}
          >
            ℕ
          </text>
          <line
            x1={66}
            y1={topY}
            x2={894}
            y2={topY}
            stroke={LAB.rule}
            strokeWidth={2}
            strokeDasharray="6 6"
          />
          <text x={874} y={topY - 14} fill={LAB.soft} fontFamily={FONT_MONO} fontSize={20}>
            ⋯
          </text>
        </g>

        {/* Bottom number line Z */}
        <g opacity={zRowT}>
          <text
            x={16}
            y={botY + 7}
            fill={LAB.muted}
            fontFamily={FONT_MONO}
            fontSize={24}
            fontWeight={700}
          >
            ℤ
          </text>
          {/* Bidirectional axis */}
          <line x1={62} y1={botY} x2={896} y2={botY} stroke={LAB.ruleStrong} strokeWidth={2.5} />
          {/* Left & right arrowheads */}
          <polyline points="74,242 60,250 74,258" fill="none" stroke={LAB.ruleStrong} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="884,242 898,250 884,258" fill="none" stroke={LAB.ruleStrong} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Zipper arcs */}
        {ZIPPER_PAIRS.map((p) => {
          const t = easeOutCubic(prog(frame, p.startF, 22));
          if (t <= 0.01) return null;
          const x1 = nX(p.n);
          const y1 = topY + 26;
          const x2 = zX(p.k);
          const y2 = botY - 26;
          const midY = (y1 + y2) * 0.5;
          const dx = x2 - x1;
          // Smooth S-curve with gentle lane offset so arcs never collide visually
          const c1x = x1 + dx * 0.14;
          const c1y = midY - 18 + (p.isEven ? 8 : -10);
          const c2x = x2 - dx * 0.14;
          const c2y = midY + 18 + (p.isEven ? 8 : -10);
          const d = `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`;
          const approxLen = Math.hypot(dx, y2 - y1) * 1.35 + 40;
          const color = p.isEven ? LAB.accent : LAB.gold;

          const dimmed =
            (highlightBranch === 'even' && !p.isEven) ||
            (highlightBranch === 'odd' && p.isEven);
          const strokeOp = dimmed ? 0.22 : 0.92;
          const sw = dimmed ? 2.2 : 3.4;

          return (
            <g key={`arc-${p.n}`} opacity={strokeOp}>
              <path
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeDasharray={approxLen}
                strokeDashoffset={approxLen * (1 - t)}
              />
              {t > 0.82 && (
                <circle
                  cx={x2}
                  cy={y2 + 2}
                  r={4.5}
                  fill={color}
                  opacity={clamp01((t - 0.82) / 0.18)}
                />
              )}
            </g>
          );
        })}

        {/* Top nodes N: 0..6 */}
        {ZIPPER_PAIRS.map((p, idx) => {
          const nodeAppear = easeOutQuart(prog(frame, revealNF + idx * 14, 14));
          const paired = frame >= p.startF;
          const color = p.isEven ? LAB.accent : LAB.gold;
          const dimmed =
            (highlightBranch === 'even' && !p.isEven) ||
            (highlightBranch === 'odd' && p.isEven);
          const cx = nX(p.n);

          return (
            <g key={`n-${p.n}`} opacity={nodeAppear * (dimmed ? 0.35 : 1)}>
              <rect
                x={cx - 26}
                y={topY - 24}
                width={52}
                height={48}
                rx={10}
                fill={paired ? (p.isEven ? 'rgba(229,75,48,0.18)' : 'rgba(215,179,108,0.16)') : LAB.card}
                stroke={paired ? color : LAB.ruleStrong}
                strokeWidth={paired ? 2.2 : 1.4}
              />
              <text
                x={cx}
                y={topY + 9}
                textAnchor="middle"
                fill={paired ? color : LAB.ink}
                fontFamily={FONT_MONO}
                fontSize={28}
                fontWeight={700}
              >
                {p.n}
              </text>
            </g>
          );
        })}

        {/* Bottom nodes Z: -3..3 */}
        {zVals.map((k) => {
          const pair = ZIPPER_PAIRS.find((p) => p.k === k)!;
          const hit = frame >= pair.startF + 14;
          const isEvenBranch = pair.isEven;
          const color = isEvenBranch ? LAB.accent : LAB.gold;
          const dimmed =
            (highlightBranch === 'even' && !isEvenBranch) ||
            (highlightBranch === 'odd' && isEvenBranch);
          const cx = zX(k);

          return (
            <g key={`z-${k}`} opacity={zRowT * (dimmed ? 0.35 : 1)}>
              <circle
                cx={cx}
                cy={botY}
                r={hit ? 23 : 19}
                fill={hit ? (isEvenBranch ? 'rgba(229,75,48,0.22)' : 'rgba(215,179,108,0.20)') : LAB.bgSurface}
                stroke={hit ? color : LAB.ruleStrong}
                strokeWidth={hit ? 2.4 : 1.5}
              />
              <text
                x={cx}
                y={botY + 9}
                textAnchor="middle"
                fill={hit ? color : LAB.muted}
                fontFamily={FONT_MONO}
                fontSize={24}
                fontWeight={700}
              >
                {k}
              </text>
              {hit && (
                <text
                  x={cx}
                  y={botY + 46}
                  textAnchor="middle"
                  fill={color}
                  fontFamily={FONT_MONO}
                  fontSize={17}
                  fontWeight={600}
                  opacity={0.85}
                >
                  f({pair.n})
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 2. RUBBER BAND STRETCH — S03: (0, 1) --[x8]--> (0, 8) --[+3]--> (3, 11)
 * ============================================================================ */

export const RubberBandStretch: React.FC<{
  frame: number;
  enterF?: number;
  stretchStartF?: number;
  shiftStartF?: number;
}> = ({ frame, enterF = 250, stretchStartF = 305, shiftStartF = 372 }) => {
  const W = 928;
  const H = 310;

  const enterT = easeOutQuart(prog(frame, enterF, 20));
  const stretchT = easeInOutCubic(prog(frame, stretchStartF, 48));
  const shiftT = easeInOutCubic(prog(frame, shiftStartF, 52));

  // World coordinate [0, 12] -> SVG X [64, 868]
  const axisX = (v: number) => 64 + (v / 12) * 804;

  // Dynamic rubber band endpoints
  const leftVal = lerp(0, 3, shiftT);
  const lengthVal = lerp(1, 8, stretchT);
  const rightVal = leftVal + lengthVal;

  const topY = 74;
  const botY = 224;

  const x0Top = axisX(0);
  const x1Top = axisX(1);
  const xL = axisX(leftVal);
  const xR = axisX(rightVal);

  // Sample interior points t in {0.25, 0.5, 0.75}
  const samples = [0.25, 0.5, 0.75];

  return (
    <div style={{ position: 'relative', width: W, height: H, opacity: enterT }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible', display: 'block' }}>
        {/* Top reference rail: original (0, 1) */}
        <line x1={48} y1={topY} x2={892} y2={topY} stroke={PAPER.rule} strokeWidth={2} />
        {[0, 1, 3, 7, 11].map((tick) => (
          <g key={`top-tick-${tick}`} opacity={tick <= 1 ? 0.95 : 0.25}>
            <line x1={axisX(tick)} y1={topY - 7} x2={axisX(tick)} y2={topY + 7} stroke={PAPER.soft} strokeWidth={1.6} />
            <text
              x={axisX(tick)}
              y={topY - 16}
              textAnchor="middle"
              fill={tick <= 1 ? PAPER.ink : PAPER.soft}
              fontFamily={FONT_MONO}
              fontSize={21}
              fontWeight={tick <= 1 ? 700 : 500}
            >
              {tick}
            </text>
          </g>
        ))}

        {/* Original (0, 1) band */}
        <line x1={x0Top} y1={topY} x2={x1Top} y2={topY} stroke={PAPER.ink} strokeWidth={7} strokeLinecap="round" />
        <circle cx={x0Top} cy={topY} r={7.5} fill={PAPER.bg} stroke={PAPER.ink} strokeWidth={3} />
        <circle cx={x1Top} cy={topY} r={7.5} fill={PAPER.bg} stroke={PAPER.ink} strokeWidth={3} />
        <text x={x1Top + 26} y={topY + 7} fill={PAPER.muted} fontFamily={FONT_SANS} fontSize={22} fontWeight={600}>
          原区间 (0, 1) · 长度 = 1
        </text>

        {/* Projection dashed rays from (0,1) endpoints to current stretched/shifted band */}
        <line
          x1={x0Top}
          y1={topY + 10}
          x2={xL}
          y2={botY - 12}
          stroke={PAPER.accent}
          strokeWidth={2}
          strokeDasharray="6 6"
          opacity={0.45 + 0.35 * Math.max(stretchT, shiftT)}
        />
        <line
          x1={x1Top}
          y1={topY + 10}
          x2={xR}
          y2={botY - 12}
          stroke={PAPER.accent}
          strokeWidth={2}
          strokeDasharray="6 6"
          opacity={0.45 + 0.35 * Math.max(stretchT, shiftT)}
        />

        {/* Midpoint projection 0.5 -> 7 */}
        {shiftT > 0.2 && (
          <line
            x1={axisX(0.5)}
            y1={topY + 10}
            x2={axisX(leftVal + 0.5 * lengthVal)}
            y2={botY - 12}
            stroke={PAPER.ink}
            strokeWidth={1.6}
            strokeDasharray="4 5"
            opacity={0.35 * shiftT}
          />
        )}

        {/* Operation pills along the projection space */}
        {stretchT > 0.1 && (
          <g opacity={easeOutCubic(clamp01((stretchT - 0.05) / 0.4))}>
            <rect
              x={216}
              y={128}
              width={186}
              height={40}
              rx={20}
              fill="rgba(217, 68, 41, 0.11)"
              stroke={PAPER.accent}
              strokeWidth={1.6}
            />
            <text x={309} y={155} textAnchor="middle" fill={PAPER.accent} fontFamily={FONT_SANS} fontSize={22} fontWeight={700}>
              ① 拉伸 × 8 倍
            </text>
          </g>
        )}
        {shiftT > 0.1 && (
          <g opacity={easeOutCubic(clamp01((shiftT - 0.05) / 0.4))}>
            <rect
              x={448}
              y={128}
              width={196}
              height={40}
              rx={20}
              fill="rgba(23, 23, 23, 0.08)"
              stroke={PAPER.ink}
              strokeWidth={1.6}
            />
            <text x={546} y={155} textAnchor="middle" fill={PAPER.ink} fontFamily={FONT_SANS} fontSize={22} fontWeight={700}>
              ② 右移 + 3 格
            </text>
          </g>
        )}

        {/* Bottom number line [0..12] */}
        <line x1={48} y1={botY} x2={892} y2={botY} stroke={PAPER.ruleStrong} strokeWidth={2.5} />
        <polyline points="880,216 894,224 880,232" fill="none" stroke={PAPER.ruleStrong} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

        {[0, 1, 3, 5, 7, 8, 9, 11].map((tick) => {
          const isTargetEnd = tick === 3 || tick === 11;
          return (
            <g key={`bot-tick-${tick}`}>
              <line
                x1={axisX(tick)}
                y1={botY - (isTargetEnd ? 10 : 6)}
                x2={axisX(tick)}
                y2={botY + (isTargetEnd ? 10 : 6)}
                stroke={isTargetEnd && shiftT > 0.85 ? PAPER.accent : PAPER.soft}
                strokeWidth={isTargetEnd ? 2.4 : 1.5}
              />
              <text
                x={axisX(tick)}
                y={botY + 38}
                textAnchor="middle"
                fill={isTargetEnd && shiftT > 0.85 ? PAPER.accent : PAPER.muted}
                fontFamily={FONT_MONO}
                fontSize={isTargetEnd ? 25 : 20}
                fontWeight={isTargetEnd ? 700 : 500}
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Stretched & shifted rubber band */}
        <line x1={xL} y1={botY} x2={xR} y2={botY} stroke={PAPER.accent} strokeWidth={10} strokeLinecap="round" />

        {/* Sample interior dots moving proportionally */}
        {samples.map((u) => {
          const sx = axisX(leftVal + u * lengthVal);
          return (
            <circle
              key={`s-${u}`}
              cx={sx}
              cy={botY}
              r={5.5}
              fill={PAPER.card}
              stroke={PAPER.ink}
              strokeWidth={2.2}
            />
          );
        })}

        {/* Open interval hollow endpoints */}
        <circle cx={xL} cy={botY} r={9.5} fill={PAPER.bg} stroke={PAPER.accent} strokeWidth={3.5} />
        <circle cx={xR} cy={botY} r={9.5} fill={PAPER.bg} stroke={PAPER.accent} strokeWidth={3.5} />

        {/* Dynamic length brace caption */}
        <text
          x={(xL + xR) * 0.5}
          y={botY + 76}
          textAnchor="middle"
          fill={PAPER.accent}
          fontFamily={FONT_MONO}
          fontSize={24}
          fontWeight={700}
        >
          ({leftVal.toFixed(shiftT > 0.99 || shiftT < 0.01 ? 0 : 1)}, {rightVal.toFixed(shiftT > 0.99 || shiftT < 0.01 ? 0 : 1)}) · 长度 = {lengthVal.toFixed(stretchT > 0.99 || stretchT < 0.01 ? 0 : 1)}
        </text>
      </svg>
    </div>
  );
};

/* ============================================================================
 * 3. DIAGONAL SNAKE GRID — S04 Tier 2: Why Z x N can be lined up as a 1D queue
 * ============================================================================ */

const SNAKE_COORDS: Array<[number, number]> = [
  [0, 0],
  [1, 0],
  [0, 1],
  [0, 2],
  [1, 1],
  [2, 0],
  [3, 0],
  [2, 1],
  [1, 2],
  [0, 3],
];

const Z_COLS = ['0', '1', '-1', '2'];
const N_ROWS = ['0', '1', '2', '3'];

export const DiagonalSnakeGrid: React.FC<{
  frame: number;
  enterF: number;
  snakeStartF: number;
}> = ({ frame, enterF, snakeStartF }) => {
  const W = 400;
  const H = 264;
  const enterT = easeOutQuart(prog(frame, enterF, 18));
  const snakeT = easeInOutCubic(prog(frame, snakeStartF, 92));

  const gx = (c: number) => 84 + c * 88;
  const gy = (r: number) => 56 + r * 58;

  // Build snake SVG path
  const pts = SNAKE_COORDS.map(([c, r]) => [gx(c), gy(r)] as const);
  const pathD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  const totalLen = pts.slice(1).reduce((acc, [x, y], i) => acc + Math.hypot(x - pts[i][0], y - pts[i][1]), 0) + 12;

  return (
    <div style={{ width: W, height: H, opacity: enterT, flexShrink: 0 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible', display: 'block' }}>
        {/* Axis titles */}
        <text x={364} y={24} fill={LAB.muted} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
          ℤ →
        </text>
        <text x={14} y={242} fill={LAB.muted} fontFamily={FONT_MONO} fontSize={18} fontWeight={700}>
          ℕ ↓
        </text>

        {/* Column headers (Z re-indexed) */}
        {Z_COLS.map((lbl, c) => (
          <text
            key={`col-${c}`}
            x={gx(c)}
            y={24}
            textAnchor="middle"
            fill={LAB.soft}
            fontFamily={FONT_MONO}
            fontSize={19}
            fontWeight={600}
          >
            {lbl}
          </text>
        ))}

        {/* Row headers (N) */}
        {N_ROWS.map((lbl, r) => (
          <text
            key={`row-${r}`}
            x={34}
            y={gy(r) + 6}
            textAnchor="middle"
            fill={LAB.soft}
            fontFamily={FONT_MONO}
            fontSize={19}
            fontWeight={600}
          >
            {lbl}
          </text>
        ))}

        {/* Subtle grid lines */}
        {[0, 1, 2, 3].map((i) => (
          <React.Fragment key={`gl-${i}`}>
            <line x1={gx(0)} y1={gy(i)} x2={gx(3)} y2={gy(i)} stroke={LAB.rule} strokeWidth={1.2} />
            <line x1={gx(i)} y1={gy(0)} x2={gx(i)} y2={gy(3)} stroke={LAB.rule} strokeWidth={1.2} />
          </React.Fragment>
        ))}

        {/* Animated diagonal snake path */}
        <path
          d={pathD}
          fill="none"
          stroke={LAB.accent}
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={totalLen}
          strokeDashoffset={totalLen * (1 - snakeT)}
          opacity={snakeT > 0.01 ? 0.92 : 0}
        />

        {/* Grid nodes */}
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const orderIdx = SNAKE_COORDS.findIndex(([sc, sr]) => sc === c && sr === r);
            const reached = orderIdx !== -1 && snakeT >= orderIdx / (SNAKE_COORDS.length - 0.5);
            return (
              <g key={`pt-${c}-${r}`}>
                <circle
                  cx={gx(c)}
                  cy={gy(r)}
                  r={reached ? 15 : 8}
                  fill={reached ? LAB.accent : LAB.card}
                  stroke={reached ? LAB.ink : LAB.ruleStrong}
                  strokeWidth={reached ? 2 : 1.4}
                />
                {reached && (
                  <text
                    x={gx(c)}
                    y={gy(r) + 6}
                    textAnchor="middle"
                    fill={LAB.ink}
                    fontFamily={FONT_MONO}
                    fontSize={16}
                    fontWeight={800}
                  >
                    {orderIdx + 1}
                  </text>
                )}
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 4. TIER CARD — S04 Cardinality 3-Tier Quick Lookup Row
 * ============================================================================ */

export const TierCard: React.FC<{
  tierNum: string;
  label: string;
  badge: string;
  badgeAccent?: 'gold' | 'vermilion' | 'neutral';
  cardTex: string;
  body: React.ReactNode;
  active: boolean;
  dimmed: boolean;
  opacity: number;
  translateY: number;
}> = ({
  tierNum,
  label,
  badge,
  badgeAccent = 'neutral',
  cardTex,
  body,
  active,
  dimmed,
  opacity,
  translateY,
}) => {
  const accentColor =
    badgeAccent === 'vermilion'
      ? LAB.accent
      : badgeAccent === 'gold'
      ? LAB.gold
      : LAB.ink;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
        padding: '22px 26px',
        borderRadius: 14,
        backgroundColor: active
          ? badgeAccent === 'vermilion'
            ? 'rgba(229, 75, 48, 0.11)'
            : 'rgba(243, 239, 231, 0.06)'
          : 'rgba(243, 239, 231, 0.025)',
        border: active
          ? `1.8px solid ${accentColor}`
          : `1px solid ${LAB.rule}`,
        opacity: opacity * (dimmed ? 0.42 : 1),
        transform: `translateY(${translateY.toFixed(1)}px)`,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 26,
              fontWeight: 800,
              color: accentColor,
            }}
          >
            {tierNum}
          </span>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 32,
              fontWeight: 700,
              color: LAB.ink,
            }}
          >
            {label}
          </span>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 20,
              fontWeight: 600,
              color: accentColor,
              padding: '3px 10px',
              borderRadius: 6,
              backgroundColor:
                badgeAccent === 'vermilion'
                  ? 'rgba(229, 75, 48, 0.16)'
                  : badgeAccent === 'gold'
                  ? 'rgba(215, 179, 108, 0.16)'
                  : 'rgba(243, 239, 231, 0.09)',
            }}
          >
            {badge}
          </span>
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: FONT_SANS,
            fontSize: 25,
            color: LAB.muted,
            lineHeight: 1.5,
          }}
        >
          {body}
        </div>
      </div>

      <div
        style={{
          flexShrink: 0,
          minWidth: 164,
          textAlign: 'right',
          paddingLeft: 16,
          borderLeft: `1px solid ${LAB.rule}`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 18,
            color: LAB.soft,
            marginBottom: 4,
          }}
        >
          基数
        </div>
        <Tex math={cardTex} size={40} color={accentColor} />
      </div>
    </div>
  );
};
