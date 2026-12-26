import React from 'react';
import { staticFile } from 'remotion';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
import { CameraKeyframe, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCheck,
  HandCross,
  HandUnderline,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { CubeHasseS30, ProofStepCard } from './LatticeProofPrimitives';
import { Ep11SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — FINITE BOOLEAN ISOMORPHISM: S_30 ~= P({a,b,c}) (local 0..1760f, Obsidian Lab)
 * ============================================================================ */
export const Scene04IsoCube: React.FC<Ep11SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 10, rx: 2.0, ry: -0.9, rz: 0 },
    { f: 560, scale: 1.01, x: 0, y: 0, rx: 1.6, ry: 0.5, rz: 0 },
    { f: 1020, scale: 1.03, x: 0, y: 8, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 1760, scale: 1.01, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  const isProofPhase = frame >= 1018;
  const cubePhaseT = 1 - easeOutCubic(prog(frame, 1006, 12));
  const proofPhaseT = easeOutQuart(prog(frame, 1018, 16));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-left"
        exitStyle="pull-out"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 86,
          }}
        >
          {/* Persistent Header */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.gold }}>
                动作 02 · 题型 02（质因数开关）
              </div>
              <div style={{ marginTop: 4, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
                有限布尔代数同构
              </div>
            </div>
            <div style={{ paddingTop: 12 }}>
              <Tex math="S_{30} \;\cong\; P(\{a,b,c\})" size={34} color={LAB.accent} />
            </div>
          </div>

          {/* PHASE A: 3-Switch Setup + 3D Cube Hasse Diagram */}
          {!isProofPhase && (
            <div style={{ opacity: cubePhaseT }}>
              {/* S_30 Algebraic Specs Strip */}
              <div
                style={{
                  marginTop: 18,
                  padding: '16px 22px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(243,239,231,0.05)',
                  border: `1px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  opacity: easeOutCubic(prog(frame, 137, 14)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex math="30 = 2 \times 3 \times 5" size={32} color={LAB.gold} />
                  <Tex math="S_{30}=\{1,2,3,5,6,10,15,30\}" size={28} color={LAB.ink} />
                </div>

                {frame >= 312 && (
                  <div
                    style={{
                      paddingTop: 10,
                      borderTop: `1px solid ${LAB.rule}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 315, 14)),
                    }}
                  >
                    <Tex math="x \land y = \gcd(x,y)" size={27} color={LAB.ink} />
                    <Tex math="x \lor y = \operatorname{lcm}(x,y)" size={27} color={LAB.ink} />
                    <Tex math="x' = 30 / x" size={27} color={LAB.accent} />
                  </div>
                )}
              </div>

              {/* 3 Prime Switch Plates */}
              {frame >= 522 && (
                <div
                  style={{
                    marginTop: 18,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 16,
                    opacity: easeOutQuart(prog(frame, 526, 16)),
                  }}
                >
                  {[
                    { p: '2', s: 'a', note: '开关 1' },
                    { p: '3', s: 'b', note: '开关 2' },
                    { p: '5', s: 'c', note: '开关 3' },
                  ].map((sw) => (
                    <div
                      key={sw.p}
                      style={{
                        padding: '12px 18px',
                        borderRadius: 10,
                        backgroundColor: 'rgba(229,75,48,0.12)',
                        border: `1.5px solid ${LAB.accent}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                        {sw.note}
                      </span>
                      <Tex math={`${sw.p} \\leftrightarrow \\{${sw.s}\\}`} size={30} color={LAB.ink} />
                    </div>
                  ))}
                </div>
              )}

              {/* 3D Cube Hasse Diagram (4 layers, 12 edges) */}
              {frame >= 624 && (
                <div
                  style={{
                    marginTop: 18,
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <CubeHasseS30
                    frame={frame}
                    level0F={678}
                    level1F={750}
                    level2F={815}
                    level3F={898}
                  />
                </div>
              )}
            </div>
          )}

          {/* PHASE B: 考场 3 行核心证明模板 */}
          {isProofPhase && (
            <div
              style={{
                opacity: proofPhaseT,
                transform: `translateY(${lerp(16, 0, proofPhaseT).toFixed(1)}px)`,
              }}
            >
              {/* Compact 8-Pair Reference Strip */}
              <div
                style={{
                  marginTop: 18,
                  padding: '14px 20px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(215, 179, 108, 0.09)',
                  border: `1px solid ${LAB.gold}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.gold }}>
                  开关映射规则
                </span>
                <Tex
                  math="f(x) = \{a \text{ 若 } 2\mid x,\; b \text{ 若 } 3\mid x,\; c \text{ 若 } 5\mid x\}"
                  size={27}
                  color={LAB.ink}
                />
              </div>

              <div
                style={{
                  marginTop: 22,
                  fontFamily: FONT_SANS,
                  fontSize: 28,
                  fontWeight: 700,
                  color: LAB.ink,
                }}
              >
                考场 3 行核心证明（直接照抄拿满分）：
              </div>

              <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 18 }}>
                {/* Line 1: Bijection */}
                <ProofStepCard
                  surface="lab"
                  frame={frame}
                  enterF={1084}
                  stepNum="①"
                  title="证双射（一一对应）"
                  checkF={1205}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.ink, lineHeight: 1.48 }}>
                    由<span style={{ color: LAB.gold, fontWeight: 700 }}>唯一素因数分解</span>，每个正因子由其含有的质数子集唯一决定，故{' '}
                    <Tex math="f: S_{30} \to P(\{a,b,c\})" size={29} color={LAB.gold} /> 为双射（8 对 8）。
                  </div>
                </ProofStepCard>

                {/* Line 2: Meet & Join */}
                <ProofStepCard
                  surface="lab"
                  frame={frame}
                  enterF={1233}
                  stepNum="②"
                  title="证保交、保并"
                  accentTitle="（共有开关 vs 合并开关）"
                  checkF={1405}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Tex math="f(\gcd(x,y)) = f(x) \cap f(y)" size={34} color={LAB.ink} />
                      <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.gold }}>
                        公因子 = 共有开关
                      </span>
                    </div>
                    {frame >= 1345 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          opacity: easeOutCubic(prog(frame, 1350, 14)),
                        }}
                      >
                        <Tex math="f(\operatorname{lcm}(x,y)) = f(x) \cup f(y)" size={34} color={LAB.ink} />
                        <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.gold }}>
                          公倍数 = 合并开关
                        </span>
                      </div>
                    )}
                  </div>
                </ProofStepCard>

                {/* Line 3: Complement */}
                <ProofStepCard
                  surface="lab"
                  frame={frame}
                  enterF={1432}
                  stepNum="③"
                  title="证保补元"
                  accentTitle="（全部反拨开关）"
                  highlight
                  checkF={1535}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Tex math="f(30 / x) = {\sim} f(x)" size={38} color={LAB.accent} />
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.ink }}>
                      不含的质数刚好取补集
                    </span>
                  </div>
                </ProofStepCard>
              </div>

              {/* Generalization Takeaway */}
              {frame >= 1575 && (
                <div
                  style={{
                    marginTop: 22,
                    padding: '18px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(229, 75, 48, 0.14)',
                    border: `1.5px solid ${LAB.accent}`,
                    fontFamily: FONT_SANS,
                    fontSize: 26,
                    fontWeight: 700,
                    color: LAB.ink,
                    lineHeight: 1.48,
                    opacity: easeOutQuart(prog(frame, 1579, 16)),
                  }}
                >
                  通用母题口诀：凡 <Tex math="n = p_1 p_2 \cdots p_k" size={30} color={LAB.gold} />（无平方因子），必有{' '}
                  <Tex math="S_n \cong P(\{a_1,\dots,a_k\})" size={30} color={LAB.accent} />，同张开关表直接照抄！
                </div>
              )}
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — SUB-BOOLEAN ALGEBRA CHECKLIST: B1 vs B2 + 3-Check (local 0..1080f, Warm Paper)
 * ============================================================================ */
export const Scene05SubBool: React.FC<Ep11SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -0.9, rz: 0 },
    { f: 420, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 860, scale: 1.02, x: 0, y: -10, rx: 2.0, ry: -0.4, rz: 0 },
    { f: 1080, scale: 1.01, x: 0, y: -10, rx: 1.6, ry: 0, rz: 0 },
  ];

  const b1T = easeOutQuart(prog(frame, 209, 18));
  const b2T = easeOutQuart(prog(frame, 537, 18));
  const listT = easeOutQuart(prog(frame, 865, 18));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="pull-out"
        exitStyle="whip-right"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 92,
          }}
        >
          {/* Header */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
            必考避坑 · 子布尔代数判定
          </div>
          <div style={{ marginTop: 4, fontFamily: FONT_SERIF, fontSize: 50, fontWeight: 700, color: PAPER.ink }}>
            3 项封闭体检（以 <Tex math="S_{30}" size={46} color={PAPER.accent} /> 为例）
          </div>

          <div
            style={{
              marginTop: 10,
              paddingBottom: 12,
              borderBottom: `1px solid ${PAPER.ruleStrong}`,
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: FONT_SANS,
              fontSize: 23,
              color: PAPER.muted,
            }}
          >
            <span>
              最小元 <Tex math="0 = 1" size={26} color={PAPER.ink} /> · 最大元{' '}
              <Tex math="1 = 30" size={26} color={PAPER.ink} />
            </span>
            <span>
              补元 <Tex math="x' = 30/x" size={26} color={PAPER.accent} />
            </span>
          </div>

          {/* Comparison Cards: B1 (PASS) vs B2 (FAIL) */}
          <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* B1 PASS */}
            {frame >= 205 && (
              <div
                style={{
                  padding: '20px 24px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(255,255,255,0.68)',
                  border: `1.5px solid ${frame >= 448 ? PAPER.ink : PAPER.ruleStrong}`,
                  borderLeft: `6px solid ${PAPER.ink}`,
                  opacity: b1T,
                  transform: `translateY(${lerp(16, 0, b1T).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex math="B_1 = \{1,\; 2,\; 15,\; 30\}" size={38} color={PAPER.ink} />
                  {frame >= 448 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <HandCheck size={34} frame={frame} startF={452} durF={12} color={PAPER.accent} />
                      <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                        是子布尔代数
                      </span>
                    </div>
                  )}
                </div>

                {frame >= 338 && (
                  <div
                    style={{
                      marginTop: 14,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      fontFamily: FONT_SANS,
                      fontSize: 25,
                      color: PAPER.ink,
                      opacity: easeOutCubic(prog(frame, 341, 14)),
                    }}
                  >
                    <div>
                      ① 含首尾 <Tex math="1, 30" size={28} color={PAPER.ink} />（4 元 = <Tex math="2^2" size={26} color={PAPER.ink} />）
                      <span style={{ marginLeft: 20 }}>
                        ② 补元成对：<Tex math="2' = 15,\; 15' = 2 \in B_1" size={28} color={PAPER.accent} />
                      </span>
                    </div>
                    {frame >= 444 && (
                      <div style={{ opacity: easeOutCubic(prog(frame, 448, 12)) }}>
                        ③ 交并封闭：<Tex math="\gcd(2,15)=1,\; \operatorname{lcm}(2,15)=30 \in B_1" size={28} color={PAPER.ink} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* B2 FAIL */}
            {frame >= 534 && (
              <div
                style={{
                  padding: '20px 24px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(217, 68, 41, 0.08)',
                  border: `1.5px solid ${PAPER.accent}`,
                  borderLeft: `6px solid ${PAPER.accent}`,
                  opacity: b2T,
                  transform: `translateY(${lerp(16, 0, b2T).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex math="B_2 = \{1,\; 2,\; 3,\; 30\}" size={38} color={PAPER.ink} />
                  {frame >= 773 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <HandCross size={32} frame={frame} startF={778} durF={12} color={PAPER.accent} />
                      <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                        不是子布尔代数
                      </span>
                    </div>
                  )}
                </div>

                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    fontFamily: FONT_SANS,
                    fontSize: 25,
                    color: PAPER.ink,
                  }}
                >
                  <div style={{ color: PAPER.muted }}>
                    看似也有 4 个元素（<Tex math="2^2" size={25} color={PAPER.muted} />），但两项直接爆雷：
                  </div>
                  {frame >= 684 && (
                    <div style={{ color: PAPER.accent, fontWeight: 700, opacity: easeOutCubic(prog(frame, 688, 12)) }}>
                      ✗ 并不封闭：<Tex math="2 \lor 3 = \operatorname{lcm}(2,3) = 6 \notin B_2" size={29} color={PAPER.accent} />
                    </div>
                  )}
                  {frame >= 769 && (
                    <div style={{ color: PAPER.accent, fontWeight: 700, opacity: easeOutCubic(prog(frame, 773, 12)) }}>
                      ✗ 补不封闭：<Tex math="2' = 30/2 = 15 \notin B_2" size={29} color={PAPER.accent} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Exam 3-Check Summary Strip */}
          {frame >= 862 && (
            <div
              style={{
                marginTop: 26,
                padding: '20px 24px',
                borderRadius: 12,
                backgroundColor: PAPER.tooltipBg,
                color: PAPER.tooltipText,
                opacity: listT,
                transform: `translateY(${lerp(16, 0, listT).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.gold, marginBottom: 12 }}>
                考场防漏 3 查清单（缺一即打叉）
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontFamily: FONT_SANS, fontSize: 25 }}>
                <div>
                  <span style={{ color: LAB.accent, fontWeight: 700 }}>① 查首尾与个数：</span>
                  含 <Tex math="0, 1" size={26} color={LAB.ink} /> 且元素数为 <Tex math="2^k" size={26} color={LAB.gold} />
                </div>
                <div>
                  <span style={{ color: LAB.accent, fontWeight: 700 }}>② 查补元成对：</span>
                  每个 <Tex math="x \in B" size={26} color={LAB.ink} /> 必有 <Tex math="x' \in B" size={26} color={LAB.gold} />
                </div>
                <div>
                  <span style={{ color: LAB.accent, fontWeight: 700 }}>③ 查交并封闭：</span>
                  任意两元 <Tex math="x \land y,\; x \lor y \in B" size={26} color={LAB.gold} />
                </div>
              </div>
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — QUIZ HOLD: 结尾 3 道阶梯题 (local 0..640f, FREEZE_LOCAL = 580 -> 60f hold)
 * Safe zone: left: 76, right: 110, top: 138..1120
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep11SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 580;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.0, ry: -0.9, rz: 0 },
    { f: 120, scale: 1.0, x: 0, y: 0, rx: 0.6, ry: 0, rz: 0 },
    { f: 420, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身',
      enterF: 95,
      body: (
        <>
          在 <Tex math="\langle S_{30},\, \mid \rangle" size={32} color={PAPER.ink} /> 中写出{' '}
          <Tex math="10" size={32} color={PAPER.accent} /> 的补元，并判断{' '}
          <Tex math="B = \{1, 5, 6, 30\}" size={32} color={PAPER.ink} /> 是否为子布尔代数？
        </>
      ),
    },
    {
      idx: '02',
      tag: '夹逼法实战',
      enterF: 223,
      body: (
        <>
          在任意格中，用两头夹逼法证明对偶分配不等式：
          <div style={{ marginTop: 8 }}>
            <Tex math="a \lor (b \land c) \;\preccurlyeq\; (a \lor b) \land (a \lor c)" size={33} color={PAPER.accent} />
          </div>
        </>
      ),
    },
    {
      idx: '03',
      tag: '同构母题迁移',
      enterF: 338,
      body: (
        <>
          对 <Tex math="\langle S_{105},\, \mid \rangle" size={32} color={PAPER.ink} />（
          <Tex math="105 = 3 \times 5 \times 7" size={29} color={PAPER.muted} />），设{' '}
          <Tex math="f(3)=\{a\},\; f(5)=\{b\},\; f(7)=\{c\}" size={29} color={PAPER.ink} />，写出{' '}
          <Tex math="f(15),\, f(21)" size={31} color={PAPER.accent} />，并验证{' '}
          <Tex math="f(15 \land 21) = f(15) \cap f(21)" size={30} color={PAPER.ink} />。
        </>
      ),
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
        breathIntensity={f >= 410 ? 0 : 0.7}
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
          <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: PAPER.ink }}>
            截屏自测 · 3 道阶梯题
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={455} frame={f} startF={20} durF={20} />
          </div>

          <div style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 30 }}>
            {quizzes.map((q) => {
              const t = easeOutQuart(prog(f, q.enterF, 18));
              return (
                <div
                  key={q.idx}
                  style={{
                    paddingBottom: 24,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: t,
                    transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                      {q.idx}
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.muted }}>
                      {q.tag}
                    </span>
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontFamily: FONT_SERIF,
                      fontSize: 30,
                      fontWeight: 600,
                      color: PAPER.ink,
                      lineHeight: 1.54,
                    }}
                  >
                    {q.body}
                  </div>
                </div>
              );
            })}
          </div>

          {f >= 460 && (
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 465, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                格的代数证明与布尔同构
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
