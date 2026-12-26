import React from 'react';
import { staticFile } from 'remotion';
import {
  CANVAS,
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  LAB,
  PAPER,
} from '../vibe/tokens';
import {
  CameraKeyframe,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import {
  EditorialSubtitle,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { ProofLine } from './SetFuncPrimitives';
import { Ep15SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — SET PROOF KEY A: ELEMENT METHOD (local 0..1170f, Obsidian Lab)
 *   Mother problem: A x (B u C) = (A x B) u (A x C)
 * ============================================================================ */
export const Scene04SetElem: React.FC<Ep15SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 420, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 960, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: -0.5, rz: 0 },
    { f: 1170, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  const trigT = easeOutQuart(prog(frame, 103, 18));
  const probT = easeOutQuart(prog(frame, 251, 18));
  const subTipT = easeOutQuart(prog(frame, 1009, 16));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="zoom-dive"
        exitStyle="pull-out"
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 96,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
            题型 03 · 集合证明第一把钥匙
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
            元素法：任取元素 + 双向 <Tex math="\iff" size={44} color={LAB.accent} />
          </div>

          {/* Trigger signal strip */}
          <div
            style={{
              marginTop: 18,
              padding: '14px 22px',
              borderRadius: 10,
              border: `1px solid ${LAB.ruleStrong}`,
              backgroundColor: 'rgba(215, 179, 108, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: trigT,
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: LAB.gold }}>
              触发信号
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.ink }}>
                <Tex math="\times" size={28} color={LAB.accent} /> 笛卡尔积
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.ink }}>
                <Tex math="P(\cdot)" size={26} color={LAB.accent} /> 幂集
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.ink }}>
                <Tex math="\subseteq" size={28} color={LAB.accent} /> 包含关系
              </span>
            </div>
          </div>

          {/* Problem bar */}
          <div
            style={{
              marginTop: 18,
              padding: '16px 24px',
              borderRadius: 10,
              border: `1px solid ${LAB.ruleStrong}`,
              backgroundColor: 'rgba(243, 239, 231, 0.04)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: probT,
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>母题证明</span>
            <Tex math="A \times (B \cup C) = (A \times B) \cup (A \times C)" size={32} color={LAB.gold} />
          </div>

          {/* Action subtitle */}
          {frame >= 405 && (
            <div
              style={{
                marginTop: 22,
                marginBottom: 14,
                fontFamily: FONT_SANS,
                fontSize: 24,
                fontWeight: 600,
                color: LAB.muted,
                opacity: easeOutCubic(prog(frame, 412, 14)),
              }}
            >
              满分模板：任取有序对 <Tex math="\langle x, y \rangle" size={28} color={LAB.ink} />，用双向等价一镜到底
            </div>
          )}

          {/* 5-step one-shot biconditional derivation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <ProofLine
              surface="lab"
              frame={frame}
              enterF={558}
              math="\langle x, y \rangle \in A \times (B \cup C)"
              mathSize={30}
              reason="任取有序对"
            />
            <ProofLine
              surface="lab"
              frame={frame}
              enterF={616}
              prefixTex="\iff"
              math="x \in A \land y \in (B \cup C)"
              mathSize={30}
              reason="笛卡尔积定义"
            />
            <ProofLine
              surface="lab"
              frame={frame}
              enterF={745}
              prefixTex="\iff"
              math="x \in A \land (y \in B \lor y \in C)"
              mathSize={30}
              reason="并集定义"
            />
            <ProofLine
              surface="lab"
              frame={frame}
              enterF={867}
              prefixTex="\iff"
              math="(x \in A \land y \in B) \lor (x \in A \land y \in C)"
              mathSize={27}
              reason="逻辑分配律"
            />
            <ProofLine
              surface="lab"
              frame={frame}
              enterF={935}
              prefixTex="\iff"
              math="\langle x, y \rangle \in (A \times B) \cup (A \times C)"
              mathSize={29}
              reason="收拢得证"
              accent
              checkF={975}
            />
          </div>

          {/* Subset tip */}
          {frame >= 1005 && (
            <div
              style={{
                marginTop: 20,
                padding: '16px 22px',
                borderRadius: 10,
                borderLeft: `5px solid ${LAB.gold}`,
                backgroundColor: 'rgba(215, 179, 108, 0.10)',
                fontFamily: FONT_SANS,
                fontSize: 25,
                color: LAB.ink,
                opacity: subTipT,
                transform: `translateY(${lerp(10, 0, subTipT).toFixed(1)}px)`,
              }}
            >
              证子集 <Tex math="X \subseteq Y" size={28} color={LAB.gold} />：把{' '}
              <Tex math="\iff" size={28} color={LAB.muted} /> 换成单向{' '}
              <Tex math="\implies" size={30} color={LAB.accent} />，任取{' '}
              <Tex math="x \in X" size={28} color={LAB.ink} /> 推到{' '}
              <Tex math="x \in Y" size={28} color={LAB.ink} /> 即可！
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — SET PROOF KEY B: ALGEBRAIC IDENTITY METHOD (local 0..1080f, Warm Paper)
 *   Mother problem: (A u B) - C = (A - C) u (B - C)
 * ============================================================================ */
export const Scene05SetAlg: React.FC<Ep15SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 460, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 920, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: -0.5, rz: 0 },
    { f: 1080, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  const knifeT = easeOutQuart(prog(frame, 185, 18));
  const exT = easeOutQuart(prog(frame, 473, 18));
  const noteT = easeOutQuart(prog(frame, 970, 16));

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
            top: 98,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
            题型 03 · 集合证明第二把钥匙
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
            恒等式演算法：见减号立刻消！
          </div>

          {/* Golden First Cut Box */}
          <div
            style={{
              marginTop: 26,
              padding: '22px 26px',
              borderRadius: 12,
              backgroundColor: 'rgba(217, 68, 41, 0.07)',
              border: `1.8px solid ${PAPER.accent}`,
              opacity: frame >= 110 ? Math.max(0.25, knifeT) : 0.25,
              transform: `translateY(${lerp(12, 0, knifeT).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: PAPER.accent }}>
              黄金第一刀 · 消除减号 <Tex math="-" size={26} color={PAPER.accent} /> 与对称差{' '}
              <Tex math="\oplus" size={26} color={PAPER.accent} />
            </div>

            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutCubic(prog(frame, 230, 14)),
                }}
              >
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <HighlightSweep
                    frame={frame}
                    startF={240}
                    durF={18}
                    style={{ left: -6, right: -6, top: 4, bottom: 2 }}
                  />
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <Tex math="X - Y \;=\; X \cap \sim Y" size={38} color={PAPER.ink} />
                  </div>
                </div>
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 600, color: PAPER.accent }}>
                  差定义（必背）
                </span>
              </div>

              {frame >= 322 && (
                <div
                  style={{
                    paddingTop: 12,
                    borderTop: `1px solid ${PAPER.rule}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutCubic(prog(frame, 327, 14)),
                  }}
                >
                  <Tex math="X \oplus Y = (X \cap \sim Y) \cup (\sim X \cap Y)" size={30} color={PAPER.ink} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: PAPER.muted }}>
                    对称差展开
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 3-line Mother Proof */}
          {frame >= 468 && (
            <div
              style={{
                marginTop: 30,
                opacity: exT,
                transform: `translateY(${lerp(16, 0, exT).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  marginBottom: 16,
                }}
              >
                <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.ink }}>
                  3 行秒证
                </span>
                <Tex math="(A \cup B) - C = (A - C) \cup (B - C)" size={32} color={PAPER.accent} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <ProofLine
                  surface="paper"
                  frame={frame}
                  enterF={645}
                  prefixTex="(A \cup B) - C \;="
                  math="(A \cup B) \cap \sim C"
                  mathSize={31}
                  reason="① 差定义"
                />
                <ProofLine
                  surface="paper"
                  frame={frame}
                  enterF={772}
                  prefixTex="="
                  math="(A \cap \sim C) \cup (B \cap \sim C)"
                  mathSize={32}
                  reason="② 分配律"
                />
                <ProofLine
                  surface="paper"
                  frame={frame}
                  enterF={894}
                  prefixTex="="
                  math="(A - C) \cup (B - C)"
                  mathSize={34}
                  reason="③ 差定义还原"
                  accent
                  checkF={950}
                />
              </div>
            </div>
          )}

          {/* Exam full-credit reminder */}
          {frame >= 966 && (
            <div
              style={{
                marginTop: 26,
                padding: '18px 24px',
                borderRadius: 10,
                borderLeft: `6px solid ${PAPER.accent}`,
                backgroundColor: PAPER.card,
                borderTop: `1px solid ${PAPER.rule}`,
                borderRight: `1px solid ${PAPER.rule}`,
                borderBottom: `1px solid ${PAPER.rule}`,
                fontFamily: FONT_SANS,
                fontSize: 25,
                fontWeight: 600,
                color: PAPER.ink,
                opacity: noteT,
                transform: `translateY(${lerp(10, 0, noteT).toFixed(1)}px)`,
              }}
            >
              考场得分铁律：每行右侧写清<span style={{ color: PAPER.accent }}>依据名称</span>（差定义 / 分配律 / 德摩根律），1 分不扣！
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — QUIZ HOLD: 结尾阶梯 3 题 (local 0..660f, FREEZE_LOCAL = 600 -> 60f hold)
 *   Safe zone: left: 76, right: 110, top: 138..1120
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep15SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 600;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 420, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身 · 容斥',
      body: (
        <>
          在 <Tex math="1" size={32} color={PAPER.ink} /> 到{' '}
          <Tex math="60" size={32} color={PAPER.accent} /> 的正整数中，既不能被{' '}
          <Tex math="2" size={32} color={PAPER.ink} /> 整除、也不能被{' '}
          <Tex math="3" size={32} color={PAPER.ink} /> 整除的整数有多少个？
        </>
      ),
      enterF: 98,
    },
    {
      idx: '02',
      tag: '左复合防反',
      body: (
        <>
          按左复合 <Tex math="(f \circ g)(x) = g(f(x))" size={30} color={PAPER.accent} />，已知{' '}
          <Tex math="f(x) = x + 2,\; g(x) = 2x" size={30} color={PAPER.ink} />，分别求{' '}
          <Tex math="(f \circ g)(x)" size={30} color={PAPER.ink} /> 与{' '}
          <Tex math="(g \circ f)(x)" size={30} color={PAPER.ink} />。
        </>
      ),
      enterF: 256,
    },
    {
      idx: '03',
      tag: '消减号演算',
      body: (
        <>
          用集合恒等式演算法化简 <Tex math="A - (A - B)" size={34} color={PAPER.accent} />
          （每步写清依据名称）。
        </>
      ),
      enterF: 375,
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
        breathIntensity={f >= 480 ? 0 : 0.7}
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
          <div style={{ fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 700, color: PAPER.ink }}>
            截屏自测 · 3 道阶梯题
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={470} frame={f} startF={20} durF={20} />
          </div>

          <div style={{ marginTop: 46, display: 'flex', flexDirection: 'column', gap: 36 }}>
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
                    <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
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

          {f >= 485 && (
            <div
              style={{
                marginTop: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 489, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                容斥 · 左复合 · 集合证明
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
