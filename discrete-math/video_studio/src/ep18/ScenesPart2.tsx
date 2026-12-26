import React from 'react';
import { staticFile } from 'remotion';
import { Tex } from '../ep01/MathPrimitives';
import {
  EditorialSubtitle,
  HandCheck,
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
import { CameraKeyframe, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { DiagonalSnakeGrid, TierCard } from './CardinalityPrimitives';
import { Ep18SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — THREE CARDINALITY TIERS: 炭黑 (local 0..1590f)
 * Tier 1: Finite (countable)
 * Tier 2: Countably infinite (aleph_0, countable) + Diagonal Snake Grid for Z x N
 * Tier 3: Uncountable (aleph = 2^{aleph_0}) + Intervals & Power Set P(N) (Cantor)
 * ============================================================================ */
export const Scene04ThreeTiers: React.FC<Ep18SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.0, ry: -1.0, rz: 0 },
    { f: 200, scale: 1.02, x: -4, y: 4, rx: 1.5, ry: -0.6, rz: 0 },
    { f: 520, scale: 1.03, x: 4, y: -2, rx: 1.6, ry: 0.8, rz: 0 },
    { f: 840, scale: 1.02, x: 0, y: -6, rx: 1.4, ry: 0, rz: 0 },
    { f: 1080, scale: 1.03, x: -4, y: -8, rx: 1.6, ry: -0.6, rz: 0 },
    { f: 1440, scale: 1.02, x: 0, y: -4, rx: 1.2, ry: 0, rz: 0 },
    { f: 1589, scale: 1.01, x: 0, y: -4, rx: 1.0, ry: 0, rz: 0 },
  ];

  const headerT = easeOutQuart(prog(frame, 8, 18));
  const t1 = easeOutQuart(prog(frame, 122, 20));
  const t2 = easeOutQuart(prog(frame, 423, 20));
  const t3 = easeOutQuart(prog(frame, 897, 22));
  const cantorT = easeOutQuart(prog(frame, 1380, 20));

  // Show the Diagonal Snake Grid panel specifically during Tier 2's Z x N explanation (700..896)
  const showSnakePanel = frame >= 696 && frame < 896;
  const snakeFadeIn = easeOutQuart(prog(frame, 696, 18));
  const snakeFadeOut = 1 - easeOutCubic(prog(frame, 876, 20));
  const snakeOp = showSnakePanel ? snakeFadeIn * snakeFadeOut : 0;

  // Which tier is currently speaking focus
  const focusTier =
    frame < 420 ? 1 : frame < 896 ? 2 : frame < 1510 ? 3 : 0; // 0 = all lit finale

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
            top: 98,
          }}
        >
          {/* Scene Title */}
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
                题型 03 · 选填大题秒杀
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
                集合基数三档秒判表
              </div>
            </div>
            <Tex math="\aleph_0 < \aleph = 2^{\aleph_0}" size={34} color={LAB.gold} />
          </div>

          {/* 3 Tiers Stack */}
          <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 22 }}>
            {/* Tier 1: Finite */}
            <TierCard
              tierNum="01"
              label="有穷集"
              badge="可数"
              badgeAccent="neutral"
              cardTex="n \in \mathbb{N}"
              active={focusTier === 1 || focusTier === 0}
              dimmed={focusTier !== 1 && focusTier !== 0}
              opacity={t1}
              translateY={lerp(20, 0, t1)}
              body={
                <>
                  例：<Tex math="\{x \in \mathbb{R} \mid x^2 - 9 = 0\} = \{-3,\, 3\}" size={28} color={LAB.ink} />
                  {'　'}
                  <Tex math="\implies |A| = 2" size={28} color={LAB.gold} />
                </>
              }
            />

            {/* Tier 2: Countably Infinite */}
            <TierCard
              tierNum="02"
              label="可数无穷集"
              badge="可数"
              badgeAccent="gold"
              cardTex="\aleph_0"
              active={focusTier === 2 || focusTier === 0}
              dimmed={focusTier !== 2 && focusTier !== 0}
              opacity={t2}
              translateY={lerp(20, 0, t2)}
              body={
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div>
                    核心名单：<Tex math="\mathbb{N},\; \mathbb{Z},\; \mathbb{Q}" size={30} color={LAB.ink} />
                  </div>
                  <div>
                    可数集有限笛卡尔积：如 <Tex math="\mathbb{Z} \times \mathbb{N}" size={29} color={LAB.gold} />（蛇形对角线排队）
                  </div>
                </div>
              }
            />

            {/* Phase A (frame 696..895): Diagonal Snake Grid Visual Expansion */}
            {showSnakePanel && (
              <div
                style={{
                  padding: '22px 28px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  border: `1.5px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 24,
                  opacity: snakeOp,
                }}
              >
                <DiagonalSnakeGrid frame={frame} enterF={700} snakeStartF={760} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.ink }}>
                    蛇形对角线串起来
                  </div>
                  <div
                    style={{
                      marginTop: 14,
                      fontFamily: FONT_SANS,
                      fontSize: 24,
                      color: LAB.muted,
                      lineHeight: 1.6,
                    }}
                  >
                    把二维网格 <Tex math="\mathbb{Z}\times\mathbb{N}" size={26} color={LAB.gold} /> 按反对角线依次编号{' '}
                    <Tex math="1, 2, 3, 4,\dots" size={26} color={LAB.accent} />，每个格点都有唯一序号，照样排成一队！
                  </div>
                </div>
              </div>
            )}

            {/* Phase B (frame >= 896): Tier 3 Uncountable + Cantor's Theorem */}
            {frame >= 896 && (
              <>
                <TierCard
                  tierNum="03"
                  label="不可数集"
                  badge="不可数"
                  badgeAccent="vermilion"
                  cardTex="\aleph = 2^{\aleph_0}"
                  active={focusTier === 3 || focusTier === 0}
                  dimmed={false}
                  opacity={t3}
                  translateY={lerp(22, 0, t3)}
                  body={
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div>
                        ① 任意非退化实数区间：<Tex math="[0,1],\; (3,11),\; \mathbb{R}" size={29} color={LAB.ink} />
                      </div>
                      <div>
                        ② 可数无穷集的幂集：<Tex math="P(\mathbb{N}),\; P(\mathbb{Z})" size={29} color={LAB.accent} />
                      </div>
                    </div>
                  }
                />

                {/* Cantor's Theorem Callout */}
                <div
                  style={{
                    marginTop: 6,
                    padding: '22px 28px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(229, 75, 48, 0.12)',
                    borderLeft: `6px solid ${LAB.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 20,
                    opacity: cantorT,
                    transform: `translateY(${lerp(18, 0, cantorT).toFixed(1)}px)`,
                  }}
                >
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                      康托尔定理 · 取幂集立刻跳级
                    </div>
                    <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 23, color: LAB.ink }}>
                      任意集合基数严格小于它的幂集，因此 <Tex math="P(\mathbb{N})" size={26} color={LAB.gold} /> 必不可数！
                    </div>
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    <Tex math="|A| < |P(A)|" size={38} color={LAB.ink} />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — PITFALLS: 暖纸 (local 0..850f)
 * 3 high-frequency exam pitfalls
 * ============================================================================ */
export const Scene05Pitfalls: React.FC<Ep18SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.0, ry: -1.0, rz: 0 },
    { f: 280, scale: 1.02, x: -3, y: 0, rx: 1.4, ry: -0.4, rz: 0 },
    { f: 580, scale: 1.02, x: 3, y: -4, rx: 1.4, ry: 0.4, rz: 0 },
    { f: 849, scale: 1.01, x: 0, y: -2, rx: 1.0, ry: 0, rz: 0 },
  ];

  const pitfalls = [
    {
      num: '01',
      title: '看清 ℕ 是否含 0',
      tex: '\\mathbb{N}=\\{0,1,2,\\dots\\}',
      desc: (
        <>
          含 <Tex math="0" size={26} color={PAPER.accent} /> 时写分段双射，千万别把{' '}
          <Tex math="f(0)" size={28} color={PAPER.accent} /> 漏在定义域外面。
        </>
      ),
      enterF: 68,
    },
    {
      num: '02',
      title: '「可数集」包含两类',
      tex: '\\text{有穷} \\cup \\text{可数无穷}',
      desc: (
        <>
          可数集 = <strong>有穷集 + 可数无穷集</strong>，遇到有限集合也是可数集，别误判成不可数！
        </>
      ),
      enterF: 283,
    },
    {
      num: '03',
      title: '区间开闭不改基数',
      tex: '(0,1) \\approx [0,1] \\approx \\mathbb{R}',
      desc: (
        <>
          去掉或加上端点不影响等势，任意非退化区间全都是不可数集，基数全为{' '}
          <Tex math="\aleph" size={30} color={PAPER.accent} />！
        </>
      ),
      enterF: 521,
    },
  ];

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
            top: 138,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 800, color: PAPER.ink }}>
            考场 3 大高频避坑
          </div>
          <div style={{ marginTop: 10 }}>
            <HandUnderline width={470} frame={frame} startF={14} durF={20} double />
          </div>

          <div style={{ marginTop: 56, display: 'flex', flexDirection: 'column', gap: 40 }}>
            {pitfalls.map((st) => {
              const t = easeOutQuart(prog(frame, st.enterF, 18));
              return (
                <div
                  key={st.num}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 24,
                    paddingBottom: 34,
                    borderBottom: `1.5px solid ${PAPER.rule}`,
                    opacity: t,
                    transform: `translateY(${lerp(22, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 44,
                      fontWeight: 800,
                      color: PAPER.accent,
                      lineHeight: 1.05,
                      width: 64,
                      flexShrink: 0,
                    }}
                  >
                    {st.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span
                          style={{
                            fontFamily: FONT_SERIF,
                            fontSize: 40,
                            fontWeight: 800,
                            color: PAPER.ink,
                          }}
                        >
                          {st.title}
                        </span>
                        <HandCheck size={32} frame={frame} startF={st.enterF + 14} durF={10} color={PAPER.accent} />
                      </div>
                      <Tex math={st.tex} size={28} color={PAPER.accent} />
                    </div>
                    <div
                      style={{
                        marginTop: 14,
                        fontFamily: FONT_SANS,
                        fontSize: 27,
                        color: PAPER.muted,
                        lineHeight: 1.56,
                      }}
                    >
                      {st.desc}
                    </div>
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
 * SCENE 06 — QUIZ HOLD: 暖纸 (local 0..740f, FREEZE_LOCAL = 672 -> 68f hold >= 55f)
 * Last subtitle ends at local 662 (< 672).
 * Safe zone: left: 76, right: 110, top: 138..1120
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep18SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 672;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 120, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 520, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身',
      body: (
        <>
          显式写出开区间 <Tex math="(0,\, 1)" size={34} color={PAPER.ink} /> 到{' '}
          <Tex math="(-2,\, 6)" size={34} color={PAPER.accent} /> 的一个线性双射{' '}
          <Tex math="g(x)" size={34} color={PAPER.ink} />。
        </>
      ),
      enterF: 105,
    },
    {
      idx: '02',
      tag: '自然数双射',
      body: (
        <>
          在 <Tex math="\mathbb{N}=\{0,1,2,\dots\}" size={32} color={PAPER.ink} /> 下，写出从{' '}
          <Tex math="\mathbb{N}" size={32} color={PAPER.ink} /> 到非负偶数集{' '}
          <Tex math="\{0,2,4,\dots\}" size={32} color={PAPER.accent} /> 的双射并验证。
        </>
      ),
      enterF: 266,
    },
    {
      idx: '03',
      tag: '基数秒判',
      body: (
        <>
          判断 <Tex math="\mathbb{Q}\times\mathbb{Z}" size={32} color={PAPER.ink} />、
          <Tex math="(0,\, 5)" size={32} color={PAPER.ink} />、
          <Tex math="P(\mathbb{Z})" size={32} color={PAPER.accent} /> 哪些是可数集、哪些不可数，并写出各自基数。
        </>
      ),
      enterF: 406,
    },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={f}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="cut"
        freezeFrame={FREEZE_LOCAL}
        breathIntensity={f >= 520 ? 0 : 0.7}
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: 110,
            top: 138,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 800, color: PAPER.ink }}>
            截屏自测 · 3 道阶梯题
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={470} frame={f} startF={20} durF={20} />
          </div>

          <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 34 }}>
            {quizzes.map((q) => {
              const t = easeOutQuart(prog(f, q.enterF, 18));
              return (
                <div
                  key={q.idx}
                  style={{
                    paddingBottom: 28,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: t,
                    transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 800, color: PAPER.accent }}>
                      {q.idx}
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.muted }}>
                      {q.tag}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 12,
                      fontFamily: FONT_SERIF,
                      fontSize: 31,
                      fontWeight: 600,
                      color: PAPER.ink,
                      lineHeight: 1.56,
                    }}
                  >
                    {q.body}
                  </div>
                </div>
              );
            })}
          </div>

          {f >= 575 && (
            <div
              style={{
                marginTop: 40,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 580, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                集合等势与可数集
              </div>
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle
        frame={f}
        subtitles={subtitles}
        surface="paper"
        freezeFrame={FREEZE_LOCAL}
      />
    </div>
  );
};
