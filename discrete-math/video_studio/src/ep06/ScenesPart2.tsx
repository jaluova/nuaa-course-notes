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
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCheck,
  HandOval,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { HuffmanTreeDiagram } from './TreePrimitives';
import { Ep06SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — HUFFMAN BUILD (Obsidian Lab, local 0..1430f)
 * ============================================================================ */
export const Scene04HuffmanBuild: React.FC<Ep06SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.07, x: 0, y: 18, rx: 3.0, ry: -1.6, rz: 0 },
    { f: 160, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 380, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 750, scale: 1.02, x: 0, y: -6, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 1150, scale: 1.01, x: 0, y: -8, rx: 1.8, ry: 0, rz: 0 },
    { f: 1430, scale: 0.95, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 1: 3-Rule Intro (0..362)
  const p1Out = easeInOutCubic(prog(frame, 344, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: 5-Weight Growth Animation (362..1430)
  const p2In = easeOutQuart(prog(frame, 364, 18));

  const timing = {
    leavesF: 390,
    step1F: 516,
    step2F: 569,
    step3F: 622,
    step4F: 685,
    bitsF: 812,
    codesF: 875,
  };

  // Current step equation & pool badge
  const getStepInfo = () => {
    if (frame < timing.step1F) {
      return {
        tag: '初始权值池',
        tex: '\\{2,\\ 3,\\ 5,\\ 7,\\ 13\\}',
        color: LAB.gold,
      };
    }
    if (frame < timing.step2F) {
      return {
        tag: '第 1 合 · 挑最小两数',
        tex: '2 + 3 = 5 \\;\\longrightarrow\\; \\{5,\\ 5,\\ 7,\\ 13\\}',
        color: LAB.accent,
      };
    }
    if (frame < timing.step3F) {
      return {
        tag: '第 2 合 · 挑最小两数',
        tex: '5 + 5 = 10 \\;\\longrightarrow\\; \\{7,\\ 10,\\ 13\\}',
        color: LAB.accent,
      };
    }
    if (frame < timing.step4F) {
      return {
        tag: '第 3 合 · 挑最小两数',
        tex: '7 + 10 = 17 \\;\\longrightarrow\\; \\{13,\\ 17\\}',
        color: LAB.accent,
      };
    }
    if (frame < timing.bitsF) {
      return {
        tag: '第 4 合 · 合成树根',
        tex: '13 + 17 = 30',
        color: LAB.gold,
      };
    }
    if (frame < 1170) {
      return {
        tag: '左枝标 0 · 右枝标 1',
        tex: '\\text{从根往下读出最佳前缀码}',
        color: LAB.gold,
      };
    }
    return {
      tag: '为什么叫前缀码？',
      tex: '\\text{全部符号在树叶上} \\implies \\text{解码绝无歧义}',
      color: LAB.accent,
    };
  };

  const stepInfo = getStepInfo();

  const codeEntries = [
    { w: '13', code: '0', enterF: 905 },
    { w: '7', code: '10', enterF: 952 },
    { w: '5', code: '110', enterF: 1004 },
    { w: '2', code: '1110', enterF: 1058 },
    { w: '3', code: '1111', enterF: 1110 },
  ];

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
        {/* Phase 1: Simple Rule */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 176,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
              题型 03 · 自底向上合并
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: LAB.ink }}>
              Huffman 最优二叉树
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={550} frame={frame} startF={24} durF={22} color={LAB.accent} />
            </div>

            <div style={{ marginTop: 64, display: 'flex', flexDirection: 'column', gap: 38 }}>
              {[
                { num: '01', title: <>每次挑最小的两个数合并</>, desc: <>相加合成一个新节点，把新节点放回权值池</>, f: 106 },
                { num: '02', title: <>重复合并，直到合成一棵大树</>, desc: <><Tex math="n" size={27} color={LAB.gold} /> 个权值一共只需合并 <Tex math="n - 1" size={27} color={LAB.gold} /> 次</>, f: 214 },
                { num: '03', title: <>左枝标 <Tex math="0" size={40} color={LAB.gold} />，右枝标 <Tex math="1" size={40} color={LAB.accent} /></>, desc: <>从树根往下走到每个叶子，串起来就是最佳前缀码</>, f: 266 },
              ].map((st) => {
                const t = easeOutQuart(prog(frame, st.f, 16));
                return (
                  <div
                    key={st.num}
                    style={{
                      display: 'flex',
                      gap: 26,
                      paddingBottom: 28,
                      borderBottom: `1px solid ${LAB.rule}`,
                      opacity: t,
                      transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                    }}
                  >
                    <div style={{ fontFamily: FONT_MONO, fontSize: 42, fontWeight: 700, color: LAB.gold, width: 60 }}>
                      {st.num}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: LAB.ink }}>
                        {st.title}
                      </div>
                      <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>
                        {st.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Phase 2: 5-Weight Tree Growth & Prefix Code Readout */}
        {frame >= 360 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 112,
              opacity: p2In,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            {/* Header + Live Pool/Merge Bar */}
            <div
              style={{
                padding: '20px 26px',
                borderRadius: 14,
                backgroundColor: 'rgba(243, 239, 231, 0.04)',
                border: `1.5px solid ${LAB.ruleStrong}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: stepInfo.color, whiteSpace: 'nowrap' }}>
                {stepInfo.tag}
              </span>
              <Tex math={stepInfo.tex} size={32} color={LAB.ink} />
            </div>

            {/* Clean Bottom-Up Huffman Binary Tree */}
            <div style={{ marginTop: 28 }}>
              <HuffmanTreeDiagram
                surface="lab"
                frame={frame}
                timing={timing}
                scale={0.96}
              />
            </div>

            {/* Bottom 5 Prefix Code Tiles (reveal from f=900) */}
            {frame >= 895 && (
              <div
                style={{
                  marginTop: 22,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                  gap: 12,
                }}
              >
                {codeEntries.map((c) => {
                  const t = easeOutQuart(prog(frame, c.enterF, 14));
                  return (
                    <div
                      key={c.w}
                      style={{
                        padding: '14px 8px',
                        borderRadius: 10,
                        backgroundColor: 'rgba(243, 239, 231, 0.05)',
                        border: `1.5px solid ${frame >= 1173 ? LAB.gold : LAB.ruleStrong}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                        opacity: t,
                        transform: `translateY(${lerp(14, 0, t).toFixed(1)}px)`,
                      }}
                    >
                      <Tex math={c.w} size={28} color={LAB.gold} />
                      <div
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 26,
                          fontWeight: 700,
                          color: LAB.ink,
                          letterSpacing: '0.04em',
                        }}
                      >
                        {c.code}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Prefix-free explanation line */}
            {frame >= 1173 && (
              <div
                style={{
                  marginTop: 26,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                  opacity: easeOutCubic(prog(frame, 1176, 16)),
                }}
              >
                <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.accent }}>
                  全挂在树叶上 → 互不为前缀 → 唯一解码
                </span>
                <HandCheck size={34} frame={frame} startF={1350} durF={12} color={LAB.accent} />
              </div>
            )}
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — HUFFMAN WEIGHT DOUBLE-CHECK & SAVING RATE (Warm Paper, 0..1470f)
 * ============================================================================ */
export const Scene05HuffmanWeight: React.FC<Ep06SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 240, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 640, scale: 1.02, x: 0, y: -4, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 860, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 1260, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
    { f: 1470, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
  ];

  // Phase 1: Double-check W(T) = 62 (0..842)
  const p1Out = easeInOutCubic(prog(frame, 824, 18));
  const p1Op = 1 - p1Out;

  // Phase 2: Fixed-length Saving Rate + Uniqueness Note (844..1470)
  const p2In = easeOutQuart(prog(frame, 846, 18));

  const hlMode: 'none' | 'leaves' | 'internals' =
    frame >= 490 ? 'internals' : frame >= 120 ? 'leaves' : 'none';

  const barT = easeOutQuart(prog(frame, 1020, 24));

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
        {/* Phase 1: W(T) Dual Verification */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 112,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
                树权 <Tex math="W(T)" size={48} color={PAPER.accent} /> 自带双校验
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.muted }}>
                {hlMode === 'internals' ? '高亮：4 个分支点（含树根）' : '高亮：5 片树叶'}
              </span>
            </div>

            {/* Compact Completed Huffman Tree */}
            <div style={{ marginTop: 14 }}>
              <HuffmanTreeDiagram
                surface="paper"
                frame={frame}
                staticComplete
                highlightMode={hlMode}
                scale={0.72}
              />
            </div>

            {/* Method 1: Definition W(T) = sum w_i l_i */}
            {frame >= 122 && (
              <div
                style={{
                  marginTop: 16,
                  padding: '20px 26px',
                  borderRadius: 14,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${hlMode === 'leaves' ? '#9E6E1E' : PAPER.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 126, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: '#9E6E1E' }}>
                    算法 1 · 定义法（权值 × 码长）
                  </span>
                  <Tex math="W(T) = \sum w_i l_i" size={28} color={PAPER.muted} />
                </div>
                <div style={{ marginTop: 14 }}>
                  <Tex
                    math="13\times 1 + 7\times 2 + 5\times 3 + 2\times 4 + 3\times 4 = 62"
                    size={35}
                    color={PAPER.ink}
                  />
                </div>
              </div>
            )}

            {/* Method 2: Internal Nodes Sum Shortcut */}
            {frame >= 490 && (
              <div
                style={{
                  marginTop: 20,
                  padding: '22px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(217, 68, 41, 0.08)',
                  border: `2px solid ${PAPER.accent}`,
                  opacity: easeOutQuart(prog(frame, 494, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                    算法 2 · 秒算验算（全部合并分支点之和）
                  </span>
                  {frame >= 756 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                        100% 稳对
                      </span>
                      <HandCheck size={32} frame={frame} startF={758} durF={12} color={PAPER.accent} />
                    </div>
                  )}
                </div>
                <div style={{ marginTop: 14 }}>
                  <Tex math="5 + 10 + 17 + 30 = 62" size={46} color={PAPER.accent} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Saving Rate vs Fixed-Length Code + Uniqueness */}
        {frame >= 842 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 138,
              opacity: p2In,
              transform: `translateY(${lerp(20, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
              高频加分追问 · 压缩效率
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: PAPER.ink }}>
              比等长编码节约了多少？
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={540} frame={frame} startF={864} durF={20} />
            </div>

            {/* Step 1: Fixed length bits & total length */}
            {frame >= 890 && (
              <div
                style={{
                  marginTop: 42,
                  padding: '24px 28px',
                  borderRadius: 14,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  opacity: easeOutQuart(prog(frame, 894, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: PAPER.muted }}>
                    5 个符号用等长二进制，至少需要：
                  </span>
                  <Tex math="\lceil \log_2 5 \rceil = 3\text{ 位}" size={36} color={PAPER.ink} />
                </div>
                {frame >= 990 && (
                  <div
                    style={{
                      paddingTop: 14,
                      borderTop: `1px solid ${PAPER.rule}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 994, 14)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: PAPER.muted }}>
                      等长编码总长度（总权 <Tex math="30" size={28} color={PAPER.ink} />）：
                    </span>
                    <Tex math="3 \times 30 = 90" size={40} color={PAPER.ink} />
                  </div>
                )}
              </div>
            )}

            {/* Visual Length Bar Comparison */}
            {frame >= 1015 && (
              <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted, marginBottom: 8 }}>
                    <span>3 位等长编码总长</span>
                    <span style={{ fontFamily: FONT_MONO, fontWeight: 700, color: PAPER.ink }}>90</span>
                  </div>
                  <div style={{ width: '100%', height: 22, borderRadius: 6, backgroundColor: 'rgba(23,23,23,0.08)', overflow: 'hidden' }}>
                    <div style={{ width: `${(100 * barT).toFixed(1)}%`, height: '100%', backgroundColor: 'rgba(23,23,23,0.42)', borderRadius: 6 }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: FONT_SANS, fontSize: 24, color: PAPER.accent, fontWeight: 700, marginBottom: 8 }}>
                    <span>Huffman 最佳编码 <Tex math="W(T)" size={24} color={PAPER.accent} /></span>
                    <span style={{ fontFamily: FONT_MONO, fontWeight: 700 }}>62（省 28）</span>
                  </div>
                  <div style={{ width: '100%', height: 22, borderRadius: 6, backgroundColor: 'rgba(23,23,23,0.08)', overflow: 'hidden' }}>
                    <div style={{ width: `${((62 / 90) * 100 * barT).toFixed(1)}%`, height: '100%', backgroundColor: PAPER.accent, borderRadius: 6 }} />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Saving percentage formula */}
            {frame >= 1100 && (
              <div
                style={{
                  marginTop: 42,
                  padding: '28px 30px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(217, 68, 41, 0.08)',
                  border: `2px solid ${PAPER.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 1104, 16)),
                }}
              >
                <Tex math="\text{节约率} = \dfrac{90 - 62}{90} = \dfrac{28}{90} \approx" size={38} color={PAPER.ink} />
                <div style={{ position: 'relative', padding: '8px 18px' }}>
                  <Tex math="31.1\%" size={54} color={PAPER.accent} />
                  <HandOval
                    width={196}
                    height={88}
                    frame={frame}
                    startF={1200}
                    durF={16}
                    color={PAPER.accent}
                    strokeWidth={4.2}
                    style={{ position: 'absolute', left: -8, top: -6 }}
                  />
                </div>
              </div>
            )}

            {/* Anti-panic Exam Tip: Uniqueness of W(T) */}
            {frame >= 1290 && (
              <div
                style={{
                  marginTop: 40,
                  padding: '22px 26px',
                  borderRadius: 12,
                  backgroundColor: PAPER.card,
                  borderLeft: `5px solid ${PAPER.accent}`,
                  borderTop: `1px solid ${PAPER.rule}`,
                  borderRight: `1px solid ${PAPER.rule}`,
                  borderBottom: `1px solid ${PAPER.rule}`,
                  opacity: easeOutQuart(prog(frame, 1294, 16)),
                }}
              >
                <div style={{ fontFamily: FONT_SERIF, fontSize: 31, fontWeight: 700, color: PAPER.ink, lineHeight: 1.45 }}>
                  考场防慌提示：左右对调会写出不同编码，但
                  <span style={{ position: 'relative', display: 'inline-block', margin: '0 6px' }}>
                    <HighlightSweep
                      frame={frame}
                      startF={1375}
                      durF={18}
                      style={{ left: -4, right: -4, bottom: 2, height: 18, zIndex: 0 }}
                    />
                    <span style={{ position: 'relative', zIndex: 1, color: PAPER.accent }}>
                      最小树权 <Tex math="W(T)" size={32} color={PAPER.accent} /> 永远唯一
                    </span>
                  </span>
                  ！
                </div>
              </div>
            )}
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — RECAP: 考场三步照抄清单 (Warm Paper, local 0..660f)
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep06SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 300, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 660, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
  ];

  const steps: Array<{
    num: string;
    title: string;
    tex: string;
    desc: React.ReactNode;
    enterF: number;
  }> = [
    {
      num: '01',
      title: '算树叶',
      tex: '2(n-1) = \\sum d(v)',
      desc: (
        <>
          套万能树叶方程，牢记树叶度数 <Tex math="d(v)=1" size={26} color={PAPER.ink} />，先表总点数 <Tex math="n" size={26} color={PAPER.ink} /> 再代入
        </>
      ),
      enterF: 68,
    },
    {
      num: '02',
      title: '画 Kruskal',
      tex: 'm = n - 1',
      desc: (
        <>
          所有边按权从小到大排队，挑便宜连、遇圈立刻打叉跳过，选满 <Tex math="n-1" size={26} color={PAPER.ink} /> 条停
        </>
      ),
      enterF: 244,
    },
    {
      num: '03',
      title: '做 Huffman',
      tex: 'W(T) = \\sum w_i l_i',
      desc: '每次合最小两数放回池子，左 0 右 1 读前缀码，最后分支点相加双校验',
      enterF: 446,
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
        exitStyle="whip-right"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 178,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink }}>
            考场三步清单
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={390} frame={frame} startF={16} durF={20} />
          </div>

          <div style={{ marginTop: 64, display: 'flex', flexDirection: 'column', gap: 46 }}>
            {steps.map((st) => {
              const t = easeOutQuart(prog(frame, st.enterF, 18));
              return (
                <div
                  key={st.num}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 26,
                    paddingBottom: 32,
                    borderBottom: `1px solid ${PAPER.rule}`,
                    opacity: t,
                    transform: `translateY(${lerp(20, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 44,
                      fontWeight: 700,
                      color: PAPER.accent,
                      lineHeight: 1.1,
                      width: 64,
                      flexShrink: 0,
                    }}
                  >
                    {st.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                          {st.title}
                        </span>
                        <HandCheck size={34} frame={frame} startF={st.enterF + 12} durF={10} color={PAPER.accent} />
                      </div>
                      <Tex math={st.tex} size={28} color={PAPER.accent} />
                    </div>
                    <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, lineHeight: 1.52 }}>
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
 * SCENE 07 — QUIZ HOLD: 结尾阶梯 3 题（全 KaTeX + 安全区 left:76, right:110, top:138..1120）
 * local 0..540f, FREEZE_LOCAL = 486 (last sub ends at 477 -> 54 frozen frames)
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep06SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 486;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 340, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒心算',
      body: (
        <>
          一棵无向树有 <Tex math="1" size={32} color={PAPER.accent} /> 个 <Tex math="3" size={32} color={PAPER.ink} /> 度点、
          <Tex math="2" size={32} color={PAPER.accent} /> 个 <Tex math="2" size={32} color={PAPER.ink} /> 度点，其余全为树叶，求它共有几片树叶？
        </>
      ),
      enterF: 82,
    },
    {
      idx: '02',
      tag: 'Huffman 计算',
      body: (
        <>
          求权集 <Tex math="\{1,\, 2,\, 4,\, 5,\, 8\}" size={34} color={PAPER.ink} /> 的最优二叉树权{' '}
          <Tex math="W(T)" size={34} color={PAPER.accent} /> 及一套最佳前缀码。
        </>
      ),
      enterF: 152,
    },
    {
      idx: '03',
      tag: '压缩效率追问',
      body: (
        <>
          接第 2 题，若改为 <Tex math="3" size={32} color={PAPER.accent} /> 位等长二进制编码，Huffman 编码比等长码正好节约了百分之多少的长度？
        </>
      ),
      enterF: 245,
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
        breathIntensity={f >= 330 ? 0 : 0.7}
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
                      fontSize: 32,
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

          {f >= 342 && (
            <div
              style={{
                marginTop: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 345, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                无向树 · Kruskal · Huffman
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
