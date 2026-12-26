import React from 'react';
import { staticFile } from 'remotion';
import { Tex } from '../ep01/MathPrimitives';
import {
  EditorialSubtitle,
  HandCheck,
  HandOval,
  HandUnderline,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
import { CameraKeyframe, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { RubberBandStretch, ZipperNumberLine } from './CardinalityPrimitives';

export interface Ep18SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK: 暖纸 (local 0..460f)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep18SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.2, ry: -1.4, rz: 0 },
    { f: 110, scale: 1.02, x: -4, y: 4, rx: 1.6, ry: -0.6, rz: 0 },
    { f: 240, scale: 1.03, x: 4, y: -4, rx: 1.8, ry: 1.0, rz: 0 },
    { f: 459, scale: 1.01, x: 0, y: 0, rx: 1.0, ry: 0.4, rz: 0 },
  ];

  const titleT = easeOutQuart(prog(frame, 4, 18));
  const q1T = easeOutQuart(prog(frame, 18, 20));
  const q2T = easeOutQuart(prog(frame, 95, 20));

  const tools = [
    { num: '01', name: '折返拉链', sub: '可数集造双射', enterF: 198 },
    { num: '02', name: '线性拉伸', sub: '区间秒写公式', enterF: 248 },
    { num: '03', name: '基数三档表', sub: '可数/不可数秒判', enterF: 298 },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="cut"
        exitStyle="whip-left"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 146,
          }}
        >
          {/* Main Title */}
          <div
            style={{
              opacity: titleT,
              transform: `translateY(${lerp(20, 0, titleT).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 66,
                fontWeight: 800,
                color: PAPER.ink,
                letterSpacing: '-0.01em',
                lineHeight: 1.16,
              }}
            >
              集合等势与可数集
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={520} frame={frame} startF={14} durF={20} double />
            </div>
          </div>

          {/* Paradox 1: N ~ Z */}
          <div
            style={{
              marginTop: 58,
              padding: '26px 32px',
              borderRadius: 14,
              backgroundColor: 'rgba(255, 255, 255, 0.56)',
              border: `1.5px solid ${PAPER.rule}`,
              borderLeft: `6px solid ${PAPER.ink}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: q1T,
              transform: `translateY(${lerp(22, 0, q1T).toFixed(1)}px)`,
            }}
          >
            <Tex math="\mathbb{N} = \{0,1,2,\dots\} \;\approx\; \mathbb{Z}" size={44} color={PAPER.ink} />
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 28,
                fontWeight: 700,
                color: PAPER.accent,
                whiteSpace: 'nowrap',
              }}
            >
              竟然一样多？
            </div>
          </div>

          {/* Paradox 2: (0, 1) uncountable */}
          <div
            style={{
              marginTop: 26,
              padding: '26px 32px',
              borderRadius: 14,
              backgroundColor: 'rgba(255, 255, 255, 0.56)',
              border: `1.5px solid ${PAPER.rule}`,
              borderLeft: `6px solid ${PAPER.accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: q2T,
              transform: `translateY(${lerp(22, 0, q2T).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <Tex math="(0,\, 1)" size={48} color={PAPER.accent} />
              <svg width={180} height={36} viewBox="0 0 180 36">
                <line x1={14} y1={18} x2={166} y2={18} stroke={PAPER.accent} strokeWidth={6} strokeLinecap="round" />
                <circle cx={14} cy={18} r={7} fill={PAPER.bg} stroke={PAPER.accent} strokeWidth={3} />
                <circle cx={166} cy={18} r={7} fill={PAPER.bg} stroke={PAPER.accent} strokeWidth={3} />
              </svg>
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 28,
                fontWeight: 700,
                color: PAPER.ink,
                whiteSpace: 'nowrap',
              }}
            >
              却根本数不完？
            </div>
          </div>

          {/* Three weapons roadmap */}
          <div
            style={{
              marginTop: 64,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 20,
            }}
          >
            {tools.map((it) => {
              const t = easeOutQuart(prog(frame, it.enterF, 18));
              return (
                <div
                  key={it.num}
                  style={{
                    padding: '24px 22px',
                    borderRadius: 12,
                    backgroundColor: PAPER.card,
                    border: `1.5px solid ${PAPER.ruleStrong}`,
                    opacity: t,
                    transform: `translateY(${lerp(22, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 26,
                      fontWeight: 800,
                      color: PAPER.accent,
                    }}
                  >
                    {it.num}
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontFamily: FONT_SERIF,
                      fontSize: 34,
                      fontWeight: 800,
                      color: PAPER.ink,
                    }}
                  >
                    {it.name}
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontFamily: FONT_SANS,
                      fontSize: 22,
                      color: PAPER.muted,
                    }}
                  >
                    {it.sub}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — ZIPPER BIJECTION: 炭黑 (local 0..1720f)
 * Prove N = {0, 1, 2, ...} ~ Z via zipper pairing + 2-step exam proof
 * ============================================================================ */
export const Scene02ZipperBijection: React.FC<Ep18SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.0, ry: -1.2, rz: 0 },
    { f: 220, scale: 1.02, x: -5, y: 4, rx: 1.6, ry: -0.8, rz: 0 },
    { f: 560, scale: 1.03, x: 4, y: 0, rx: 1.8, ry: 0.8, rz: 0 },
    { f: 860, scale: 1.02, x: 0, y: -6, rx: 1.4, ry: 0, rz: 0 },
    { f: 1180, scale: 1.03, x: -4, y: -10, rx: 1.6, ry: -0.6, rz: 0 },
    { f: 1460, scale: 1.02, x: 4, y: -10, rx: 1.4, ry: 0.6, rz: 0 },
    { f: 1719, scale: 1.01, x: 0, y: -6, rx: 1.0, ry: 0, rz: 0 },
  ];

  const headerT = easeOutQuart(prog(frame, 8, 18));
  const formulaT = easeOutQuart(prog(frame, 810, 22));
  const evenRowT = easeOutQuart(prog(frame, 865, 18));
  const oddRowT = easeOutQuart(prog(frame, 970, 18));
  const proof1T = easeOutQuart(prog(frame, 1102, 20));
  const proof2T = easeOutQuart(prog(frame, 1392, 20));

  // Highlight active branch while explaining piecewise formula & injectivity
  const highlightBranch: 'none' | 'even' | 'odd' | 'both' =
    (frame >= 865 && frame < 968) || (frame >= 1182 && frame < 1272)
      ? 'even'
      : (frame >= 968 && frame < 1090) || (frame >= 1272 && frame < 1384)
      ? 'odd'
      : 'none';

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="whip-left"
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 96,
          }}
        >
          {/* Scene Title + Goal */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              opacity: headerT,
              transform: `translateY(${lerp(16, 0, headerT).toFixed(1)}px)`,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: 700,
                  color: LAB.accent,
                  letterSpacing: '0.06em',
                }}
              >
                题型 01 · 可数集双射构造
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: FONT_SERIF,
                  fontSize: 44,
                  fontWeight: 800,
                  color: LAB.ink,
                }}
              >
                折返拉链法
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Tex math="\mathbb{N}=\{0,1,2,\dots\} \;\approx\; \mathbb{Z}" size={36} color={LAB.gold} />
            </div>
          </div>

          {/* Zipper Number Line Animation */}
          <div style={{ marginTop: 22 }}>
            <ZipperNumberLine
              frame={frame}
              revealNF={195}
              revealZF={410}
              highlightBranch={highlightBranch}
            />
          </div>

          {/* Legend */}
          <div
            style={{
              marginTop: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 36,
              opacity: easeOutCubic(prog(frame, 520, 18)),
              fontFamily: FONT_SANS,
              fontSize: 21,
              color: LAB.muted,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 14, height: 4, borderRadius: 2, backgroundColor: LAB.accent, display: 'inline-block' }} />
              <span>偶数支（向左铺满 <Tex math="\le 0" size={22} color={LAB.accent} />）</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 14, height: 4, borderRadius: 2, backgroundColor: LAB.gold, display: 'inline-block' }} />
              <span>奇数支（向右铺满 <Tex math="> 0" size={22} color={LAB.gold} />）</span>
            </span>
          </div>

          {/* Piecewise Formula Box */}
          <div
            style={{
              marginTop: 22,
              padding: '22px 30px',
              borderRadius: 14,
              backgroundColor: 'rgba(243, 239, 231, 0.045)',
              border: `1.5px solid ${LAB.ruleStrong}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 28,
              opacity: formulaT,
              transform: `translateY(${lerp(18, 0, formulaT).toFixed(1)}px)`,
            }}
          >
            <Tex math="f(n) =" size={44} color={LAB.ink} />
            <div
              style={{
                borderLeft: `3.5px solid ${LAB.ink}`,
                borderRadius: '10px 0 0 10px',
                paddingLeft: 24,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 26, opacity: evenRowT }}>
                <Tex math="-\dfrac{n}{2}\,,\quad n\text{ 为偶数}" size={36} color={LAB.accent} />
                <span style={{ fontFamily: FONT_MONO, fontSize: 21, color: LAB.soft }}>
                  0→0, 2→-1, 4→-2
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 26, opacity: oddRowT }}>
                <Tex math="\dfrac{n+1}{2}\,,\quad n\text{ 为奇数}" size={36} color={LAB.gold} />
                <span style={{ fontFamily: FONT_MONO, fontSize: 21, color: LAB.soft }}>
                  1→1, 3→2, 5→3
                </span>
              </div>
            </div>
          </div>

          {/* Exam 2-Step Verification */}
          <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Step 1: Injective */}
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 12,
                backgroundColor: 'rgba(243, 239, 231, 0.035)',
                borderLeft: `5px solid ${LAB.gold}`,
                opacity: proof1T,
                transform: `translateY(${lerp(16, 0, proof1T).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.gold }}>
                  ① 单射（两支不撞车）
                </div>
                <HandCheck size={30} frame={frame} startF={1355} durF={12} color={LAB.gold} />
              </div>
              <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 24, color: LAB.ink, lineHeight: 1.5 }}>
                偶支 <Tex math="f(n)\le 0" size={26} color={LAB.accent} /> 严格递减，奇支{' '}
                <Tex math="f(n)>0" size={26} color={LAB.gold} /> 严格递增，两支值域互不相交
              </div>
            </div>

            {/* Step 2: Surjective */}
            <div
              style={{
                padding: '18px 24px',
                borderRadius: 12,
                backgroundColor: 'rgba(229, 75, 48, 0.09)',
                borderLeft: `5px solid ${LAB.accent}`,
                opacity: proof2T,
                transform: `translateY(${lerp(16, 0, proof2T).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.accent }}>
                  ② 满射（任取 <Tex math="k\in\mathbb{Z}" size={26} color={LAB.accent} /> 反找原像）
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {frame >= 1650 && (
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 24,
                        fontWeight: 800,
                        color: LAB.accent,
                        opacity: easeOutCubic(prog(frame, 1650, 14)),
                      }}
                    >
                      双射
                    </span>
                  )}
                  <HandCheck size={34} frame={frame} startF={1654} durF={12} color={LAB.accent} />
                </div>
              </div>
              <div
                style={{
                  marginTop: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                  fontFamily: FONT_SANS,
                  fontSize: 24,
                  color: LAB.ink,
                }}
              >
                <span>
                  <Tex math="k \le 0 \Rightarrow n = -2k" size={27} color={LAB.accent} />（偶）
                </span>
                <span>
                  <Tex math="k > 0 \Rightarrow n = 2k - 1" size={27} color={LAB.gold} />（奇）
                </span>
                <span>
                  <Tex math="\Rightarrow f(n) = k" size={27} color={LAB.ink} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — INTERVAL STRETCH: 暖纸 (local 0..1550f)
 * Prove (0, 1) ~ (3, 11) via rubber-band stretch + g(x) = a + (b-a)x + 2-line proof
 * ============================================================================ */
export const Scene03IntervalStretch: React.FC<Ep18SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.0, ry: 1.2, rz: 0 },
    { f: 280, scale: 1.02, x: -4, y: 4, rx: 1.5, ry: 0.6, rz: 0 },
    { f: 520, scale: 1.03, x: 4, y: -4, rx: 1.6, ry: -0.8, rz: 0 },
    { f: 920, scale: 1.02, x: 0, y: -8, rx: 1.4, ry: 0.4, rz: 0 },
    { f: 1280, scale: 1.02, x: -3, y: -8, rx: 1.4, ry: -0.4, rz: 0 },
    { f: 1549, scale: 1.01, x: 0, y: -4, rx: 1.0, ry: 0, rz: 0 },
  ];

  const headerT = easeOutQuart(prog(frame, 8, 18));
  const genFormulaT = easeOutQuart(prog(frame, 486, 20));
  const subFormulaT = easeOutQuart(prog(frame, 682, 20));
  const injT = easeOutQuart(prog(frame, 868, 20));
  const surjT = easeOutQuart(prog(frame, 1146, 20));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="whip-left"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 98,
          }}
        >
          {/* Scene Title + Goal */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              opacity: headerT,
              transform: `translateY(${lerp(16, 0, headerT).toFixed(1)}px)`,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: 700,
                  color: PAPER.accent,
                  letterSpacing: '0.06em',
                }}
              >
                题型 02 · 开区间线性双射
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: FONT_SERIF,
                  fontSize: 44,
                  fontWeight: 800,
                  color: PAPER.ink,
                }}
              >
                橡皮筋拉伸平移
              </div>
            </div>
            <Tex math="(0,\, 1) \;\approx\; (3,\, 11)" size={40} color={PAPER.accent} />
          </div>

          {/* Rubber-band stretch visualization */}
          <div style={{ marginTop: 22 }}>
            <RubberBandStretch
              frame={frame}
              enterF={248}
              stretchStartF={296}
              shiftStartF={368}
            />
          </div>

          {/* General & Substituted Formula Card */}
          <div
            style={{
              marginTop: 18,
              padding: '22px 30px',
              borderRadius: 14,
              backgroundColor: 'rgba(255, 255, 255, 0.68)',
              border: `1.5px solid ${PAPER.ruleStrong}`,
              borderLeft: `6px solid ${PAPER.accent}`,
              opacity: genFormulaT,
              transform: `translateY(${lerp(18, 0, genFormulaT).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: PAPER.muted }}>
                通用万能公式
              </span>
              <Tex math="g(x) = a + (b - a)x" size={40} color={PAPER.ink} />
              <Tex math="(0,1)\to(a,b)" size={24} color={PAPER.soft} />
            </div>

            <div
              style={{
                marginTop: 16,
                paddingTop: 16,
                borderTop: `1px dashed ${PAPER.ruleStrong}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: subFormulaT,
                transform: `translateY(${lerp(12, 0, subFormulaT).toFixed(1)}px)`,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                代入 <Tex math="a=3,\; b=11" size={26} color={PAPER.ink} />
              </span>
              <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', padding: '4px 16px' }}>
                <Tex math="g(x) = 3 + 8x" size={44} color={PAPER.accent} />
                <HandOval
                  width={310}
                  height={72}
                  frame={frame}
                  startF={756}
                  durF={20}
                  color={PAPER.accent}
                  strokeWidth={4}
                  style={{ position: 'absolute', left: -12, top: -6 }}
                />
              </div>
            </div>
          </div>

          {/* 2-Line Exam Proof */}
          <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Injective */}
            <div
              style={{
                padding: '18px 26px',
                borderRadius: 12,
                backgroundColor: PAPER.card,
                border: `1.5px solid ${PAPER.rule}`,
                opacity: injT,
                transform: `translateY(${lerp(16, 0, injT).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.ink }}>
                  ① 单射验证
                </span>
                <HandCheck size={30} frame={frame} startF={1080} durF={12} color={PAPER.accent} />
              </div>
              <div style={{ marginTop: 10 }}>
                <Tex math="3 + 8x_1 = 3 + 8x_2 \;\implies\; x_1 = x_2" size={34} color={PAPER.ink} />
              </div>
            </div>

            {/* Surjective */}
            <div
              style={{
                padding: '18px 26px',
                borderRadius: 12,
                backgroundColor: 'rgba(217, 68, 41, 0.065)',
                border: `1.5px solid rgba(217, 68, 41, 0.34)`,
                opacity: surjT,
                transform: `translateY(${lerp(16, 0, surjT).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.accent }}>
                  ② 满射验证（反解 <Tex math="x" size={26} color={PAPER.accent} />）
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {frame >= 1480 && (
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 24,
                        fontWeight: 800,
                        color: PAPER.accent,
                        opacity: easeOutCubic(prog(frame, 1480, 14)),
                      }}
                    >
                      双射
                    </span>
                  )}
                  <HandCheck size={34} frame={frame} startF={1484} durF={12} color={PAPER.accent} />
                </div>
              </div>
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.ink }}>
                  任取 <Tex math="y \in (3, 11)" size={28} color={PAPER.ink} />，取{' '}
                  <Tex math="x = \dfrac{y - 3}{8} \in (0, 1)" size={32} color={PAPER.accent} />，有{' '}
                  <Tex math="g(x) = y" size={30} color={PAPER.ink} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
