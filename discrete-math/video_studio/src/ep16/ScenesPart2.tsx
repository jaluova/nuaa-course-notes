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
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  DiagonalMatrix2x2,
  ReductioProofRow,
  ReductioRowSpec,
  TruthVerdictCard,
} from './LogicCounterPrimitives';
import { Ep16SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — BINARY PREDICATE QUANTIFIER SWAP (Obsidian Lab, local 0..1160f)
 * On D={0,1}, R(x,y): x=y (Identity matrix) disproves forall x exists y == exists y forall x.
 * ============================================================================ */
export const Scene04BinaryQuant: React.FC<Ep16SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.6, ry: -1.2, rz: 0 },
    { f: 493, scale: 1.02, x: 0, y: 2, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 860, scale: 1.02, x: 0, y: -10, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 1160, scale: 1.02, x: 0, y: -8, rx: 1.8, ry: 0, rz: 0 },
  ];

  const probT = easeOutQuart(prog(frame, 138, 18));
  const relT = easeOutQuart(prog(frame, 493, 18));
  const verdictT = easeOutQuart(prog(frame, 1062, 16));

  const hlMode: 'none' | 'diagonal' | 'rows' | 'cols' =
    frame >= 860 ? 'cols' : frame >= 684 ? 'rows' : frame >= 619 ? 'diagonal' : 'none';
  const hlStart = frame >= 860 ? 860 : frame >= 684 ? 684 : 619;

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
            top: 98,
          }}
        >
          {/* Scene Title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                进阶秒杀 · 量词换序反例
              </div>
              <div style={{ marginTop: 4, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
                二元谓词与单位阵
              </div>
            </div>
            <div style={{ opacity: probT }}>
              <Tex math="D = \{0,\, 1\}" size={36} color={LAB.gold} />
            </div>
          </div>

          {/* Formula comparison strip */}
          <div
            style={{
              marginTop: 18,
              padding: '16px 24px',
              borderRadius: 10,
              backgroundColor: 'rgba(243, 239, 231, 0.045)',
              border: `1.5px solid ${LAB.ruleStrong}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              opacity: probT,
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: LAB.muted }}>
              证不等值：
            </span>
            <Tex
              math="\forall x\exists y\,R(x, y) \;\mathrel{\rlap{\hskip 0.68em /}\Longleftrightarrow}\; \exists y\forall x\,R(x, y)"
              size={38}
              color={LAB.ink}
            />
          </div>

          {/* Equality Relation Choice */}
          <div
            style={{
              marginTop: 20,
              padding: '16px 26px',
              borderRadius: 10,
              backgroundColor: 'rgba(215, 179, 108, 0.11)',
              border: `1.5px solid ${LAB.gold}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: relT,
              transform: `translateY(${lerp(16, 0, relT).toFixed(1)}px)`,
            }}
          >
            <span style={{ fontFamily: FONT_SANS, fontSize: 27, fontWeight: 700, color: LAB.ink }}>
              取最简相等关系
            </span>
            <Tex math="R(x, y) : \; x = y \;\;\text{（单位阵）}" size={34} color={LAB.gold} />
          </div>

          {/* 2x2 Identity Matrix */}
          {frame >= 590 && (
            <div style={{ marginTop: 22 }}>
              <DiagonalMatrix2x2
                surface="lab"
                frame={frame}
                enterF={600}
                cornerTex="R(x,y)"
                colLabelsTex={['y = 0', 'y = 1']}
                rowLabelsTex={['x = 0', 'x = 1']}
                cells={[
                  [1, 0],
                  [0, 1],
                ]}
                cellRevealF={[
                  [619, 632],
                  [638, 625],
                ]}
                highlightMode={hlMode}
                highlightStartF={hlStart}
                cellSubTex={[
                  ['0=0', '0\\neq 1'],
                  ['1\\neq 0', '1=1'],
                ]}
                compact
              />
            </div>
          )}

          {/* Side-by-side Row vs Column Verdicts */}
          <div style={{ marginTop: 24, display: 'flex', gap: 20 }}>
            <TruthVerdictCard
              surface="lab"
              frame={frame}
              enterF={684}
              markF={773}
              label="左式 · 逐行看"
              formulaTex="\forall x\exists y\,R(x,y)"
              meaning="每行至少有 1 个 1（人人都有自己）"
              truthVal={1}
            />
            <TruthVerdictCard
              surface="lab"
              frame={frame}
              enterF={860}
              markF={950}
              label="右式 · 逐列看"
              formulaTex="\exists y\forall x\,R(x,y)"
              meaning="存在某一列全为 1（有人等于所有人）"
              truthVal={0}
            />
          </div>

          {/* Final Verdict Line */}
          {frame >= 1056 && (
            <div
              style={{
                marginTop: 26,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
                opacity: verdictT,
              }}
            >
              <Tex math="1 \neq 0" size={40} color={LAB.accent} />
              <span style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: LAB.ink }}>
                一真一假，瞬间证毕！
              </span>
              <HandCheck size={40} frame={frame} startF={1075} color={LAB.gold} />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — REDUCTIO AD ABSURDUM TEMPLATE (Warm Paper, local 0..1600f)
 * Phase A: 3-Step Iron Rules; Phase B: Standard 9-Step Proof Table.
 * ============================================================================ */
const REDUCTIO_ROWS: ReductioRowSpec[] = [
  { step: 1, stepCircle: '①', formulaTex: 'p', reason: '附加前提引入（假设 ¬(¬p) ≡ p）', enterF: 855, kind: 'assumed' },
  { step: 2, stepCircle: '②', formulaTex: 'p \\to q', reason: '前提引入', enterF: 905, kind: 'premise' },
  { step: 3, stepCircle: '③', formulaTex: 'q', reason: '①② 假言推理', enterF: 954, kind: 'derived' },
  { step: 4, stepCircle: '④', formulaTex: 'q \\to r', reason: '前提引入', enterF: 1019, kind: 'premise' },
  { step: 5, stepCircle: '⑤', formulaTex: 'r', reason: '③④ 假言推理', enterF: 1095, kind: 'derived' },
  { step: 6, stepCircle: '⑥', formulaTex: '\\neg r \\lor s', reason: '前提引入', enterF: 1184, kind: 'premise' },
  { step: 7, stepCircle: '⑦', formulaTex: 's', reason: '⑤⑥ 析取三段论', enterF: 1255, kind: 'derived' },
  { step: 8, stepCircle: '⑧', formulaTex: '\\neg s', reason: '前提引入', enterF: 1328, kind: 'premise' },
  { step: 9, stepCircle: '⑨', formulaTex: 's \\land \\neg s', reason: '⑦⑧ 合取引入（矛盾！）', enterF: 1389, kind: 'contradiction' },
];

export const Scene05Reductio: React.FC<Ep16SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 343, scale: 1.02, x: 0, y: 4, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 794, scale: 1.01, x: 0, y: -4, rx: 1.8, ry: -0.5, rz: 0 },
    { f: 1389, scale: 1.02, x: 0, y: -12, rx: 2.0, ry: 0, rz: 0 },
    { f: 1600, scale: 1.02, x: 0, y: -10, rx: 1.8, ry: 0, rz: 0 },
  ];

  const probT = easeOutQuart(prog(frame, 105, 18));
  const rulesExit = easeInOutCubic(prog(frame, 770, 22));
  const tableEnter = easeOutQuart(prog(frame, 794, 18));
  const qedT = easeOutQuart(prog(frame, 1489, 16));

  let latestIdx = -1;
  for (let i = REDUCTIO_ROWS.length - 1; i >= 0; i--) {
    if (frame >= REDUCTIO_ROWS[i].enterF) {
      latestIdx = i;
      break;
    }
  }

  const ironRules = [
    {
      num: '01',
      title: '结论取反，当附加前提引入',
      detailTex: '\\neg(\\neg p) \\equiv p',
      note: '把目标结论的否定直接拉进前提栏',
      enterF: 396,
    },
    {
      num: '02',
      title: '顺着多米诺推演，撞出矛盾',
      detailTex: 'A \\land \\neg A',
      note: '假言推理 + 析取三段论一路推到底',
      enterF: 556,
    },
    {
      num: '03',
      title: '宣布假设崩溃，原结论得证',
      detailTex: '\\therefore\\; \\neg p',
      note: '矛盾说明反面不成立，原结论必真',
      enterF: 689,
    },
  ];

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
            top: 94,
          }}
        >
          {/* Scene Title */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
            题型 2 · 归谬法（反证法）满分模板
          </div>
          <div style={{ marginTop: 4, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
            结论取反，借力撞矛盾
          </div>

          {/* Persistent Problem Statement Bar */}
          <div
            style={{
              marginTop: 16,
              padding: '16px 24px',
              borderRadius: 10,
              backgroundColor: PAPER.card,
              border: `1.5px solid ${PAPER.ruleStrong}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: probT,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.muted }}>
                前提
              </span>
              <Tex math="p\to q,\;\; q\to r,\;\; \neg r\lor s,\;\; \neg s" size={32} color={PAPER.ink} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                结论
              </span>
              <Tex math="\neg p" size={36} color={PAPER.accent} />
            </div>
          </div>

          {/* Phase A: 3-Step Iron Rules */}
          {frame >= 340 && rulesExit < 0.99 && (
            <div
              style={{
                marginTop: 34,
                opacity: 1 - rulesExit,
                transform: `translateY(${(-20 * rulesExit).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.ink }}>
                归谬法 3 步铁律
              </div>
              <div style={{ marginTop: 6 }}>
                <HandUnderline width={270} frame={frame} startF={350} durF={16} strokeWidth={4.2} />
              </div>

              <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 22 }}>
                {ironRules.map((r) => {
                  const t = easeOutQuart(prog(frame, r.enterF, 18));
                  return (
                    <div
                      key={r.num}
                      style={{
                        padding: '24px 28px',
                        borderRadius: 12,
                        backgroundColor: PAPER.card,
                        border: `1.5px solid ${PAPER.ruleStrong}`,
                        borderLeft: `6px solid ${PAPER.accent}`,
                        opacity: t,
                        transform: `translateY(${lerp(20, 0, t).toFixed(1)}px)`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                          <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                            {r.num}
                          </span>
                          <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                            {r.title}
                          </span>
                        </div>
                        <Tex math={r.detailTex} size={36} color={PAPER.accent} />
                      </div>
                      <div
                        style={{
                          marginTop: 10,
                          paddingLeft: 52,
                          fontFamily: FONT_SANS,
                          fontSize: 25,
                          color: PAPER.muted,
                        }}
                      >
                        {r.note}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Phase B: Standard 9-Step Proof Table */}
          {frame >= 790 && (
            <div style={{ marginTop: 20, opacity: tableEnter }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '64px 290px 1fr',
                  padding: '0 20px 10px',
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  fontWeight: 700,
                  color: PAPER.soft,
                  borderBottom: `1.5px solid ${PAPER.ruleStrong}`,
                }}
              >
                <span>行号</span>
                <span>推导公式</span>
                <span style={{ textAlign: 'right' }}>规则依据</span>
              </div>

              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {REDUCTIO_ROWS.map((row, idx) => (
                  <ReductioProofRow
                    key={row.step}
                    row={row}
                    frame={frame}
                    isLatest={idx === latestIdx}
                  />
                ))}
              </div>

              {/* QED Conclusion Stamp */}
              {frame >= 1485 && (
                <div
                  style={{
                    marginTop: 22,
                    padding: '18px 28px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(217, 68, 41, 0.09)',
                    border: `2px solid ${PAPER.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: qedT,
                    transform: `translateY(${lerp(14, 0, qedT).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                      假设崩溃，原结论
                    </span>
                    <Tex math="\neg p" size={40} color={PAPER.accent} />
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                      满分得证！
                    </span>
                  </div>
                  <HandCheck size={42} frame={frame} startF={1502} color={PAPER.accent} />
                </div>
              )}
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — QUIZ HOLD (Warm Paper, local 0..600f, FREEZE_LOCAL = 538 -> 62f hold)
 * Strictly within safe zone: left: 76, right: 110, top: 138..1120.
 * Last subtitle ends at local f=523 (fades by f=528 < 538).
 * ============================================================================ */
export const Scene06Quiz: React.FC<Ep16SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 538;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.6, ry: 0, rz: 0 },
    { f: 360, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒热身',
      body: (
        <>
          在有限个体域 <Tex math="D = \{1,\, 2\}" size={34} color={PAPER.ink} /> 上消去量词，展开{' '}
          <Tex math="\forall x\big(P(x) \to Q(x)\big)" size={34} color={PAPER.accent} />。
        </>
      ),
      enterF: 83,
    },
    {
      idx: '02',
      tag: '对角错位造反例',
      body: (
        <>
          在 <Tex math="D = \{1,\, 2\}" size={34} color={PAPER.ink} /> 上构造一组赋值，证明{' '}
          <Tex math="\forall x\,P(x) \to \forall x\,Q(x)" size={32} color={PAPER.accent} /> 与{' '}
          <Tex math="\forall x\big(P(x) \to Q(x)\big)" size={32} color={PAPER.ink} /> 不逻辑等值。
        </>
      ),
      enterF: 156,
    },
    {
      idx: '03',
      tag: '归谬法小练',
      body: (
        <>
          用归谬法证明：前提 <Tex math="p \to q,\;\; q \to \neg p" size={34} color={PAPER.ink} />，结论{' '}
          <Tex math="\neg p" size={36} color={PAPER.accent} />。
        </>
      ),
      enterF: 286,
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
        breathIntensity={f >= 460 ? 0 : 0.7}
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

          {f >= 390 && (
            <div
              style={{
                marginTop: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 395, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                一阶造反例与归谬法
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
