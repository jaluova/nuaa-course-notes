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
  anticipatePop,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import {
  EditorialSubtitle,
  HandOval,
  HandStrike,
  HandUnderline,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  DominoChainStrip,
  DominoTile,
  ProofLedger,
  ProofRowDef,
  TriggerDominoStage,
} from './LogicPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep02SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK: 破除背定律恐惧（暖纸，0..440f）
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep02SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 170, scale: 1.03, x: 0, y: 6, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 240, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: -0.5, rz: 0 },
    { f: 390, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
    { f: 440, scale: 1.22, x: 0, y: 16, rx: 3.6, ry: 1.2, rz: 0, ease: 'cushioned' },
  ];

  // Phase 1 (0..220): Chaotic premises + 10+ textbook rules struck out at f=173
  const p1Out = easeInOutCubic(prog(frame, 212, 16));
  const p1Op = 1 - p1Out;

  // Phase 2 (222..440): 3 Triggers + 1 CP + domino preview
  const p2In = easeOutQuart(prog(frame, 222, 16));

  const textbookLaws = [
    '附加律',
    '化简律',
    '假言推理',
    '拒取式',
    '析取三段论',
    '假言三段论',
    '等价三段论',
    '构造性二难',
    '破坏性二难',
    '合取引入律',
    '德摩根律',
    '归谬法 · 逆否',
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="cut"
        exitStyle="zoom-dive"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 132,
          }}
        >
          {/* Main Title */}
          <div
            style={{
              opacity: easeOutQuart(prog(frame, 0, 16)),
              transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 0, 16))).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 64,
                fontWeight: 700,
                color: PAPER.ink,
                letterSpacing: '0.02em',
              }}
            >
              命题逻辑推理证明
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: FONT_SANS,
                fontSize: 30,
                fontWeight: 600,
                color: PAPER.muted,
              }}
            >
              盯紧单文字，一步步推到底
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={380} frame={frame} startF={14} durF={18} />
            </div>
          </div>

          {/* Phase 1: Messy premises + Textbook 12-law wall struck out */}
          {p1Op > 0.01 && (
            <div style={{ marginTop: 42, opacity: p1Op }}>
              {/* 4 messy-looking lines */}
              <div
                style={{
                  padding: '24px 28px',
                  borderRadius: 14,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  opacity: easeOutCubic(prog(frame, 55, 16)),
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 23,
                    fontWeight: 600,
                    color: PAPER.soft,
                    marginBottom: 16,
                  }}
                >
                  考场常见证明题（一堆前提，不知第一步写啥？）
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '16px 26px',
                  }}
                >
                  <Tex math="\text{①}\; (\neg y \lor z) \land \neg z" size={32} color={PAPER.ink} />
                  <Tex math="\text{②}\; x \to y" size={32} color={PAPER.ink} />
                  <Tex math="\text{③}\; \neg(\neg x \land w)" size={32} color={PAPER.ink} />
                  <Tex math="\text{④}\; (p \lor q) \to (r \land s)" size={32} color={PAPER.ink} />
                </div>
              </div>

              {/* 12-law wall */}
              <div
                style={{
                  position: 'relative',
                  marginTop: 34,
                  padding: '24px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(23, 23, 23, 0.03)',
                  border: `1px solid ${PAPER.rule}`,
                  opacity: easeOutCubic(prog(frame, 18, 16)),
                }}
              >
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    fontWeight: 700,
                    color: PAPER.muted,
                    marginBottom: 16,
                  }}
                >
                  课本「10+ 条推理定律表」
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    gap: '12px 16px',
                    opacity: frame >= 173 ? 0.34 : 0.85,
                  }}
                >
                  {textbookLaws.map((law) => (
                    <div
                      key={law}
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 22,
                        color: PAPER.muted,
                        padding: '8px 10px',
                        borderBottom: `1px solid ${PAPER.rule}`,
                      }}
                    >
                      {law}
                    </div>
                  ))}
                </div>

                {/* Big Vermilion HandStrike slashing the entire law table */}
                {frame >= 170 && (
                  <HandStrike
                    width={912}
                    height={250}
                    frame={frame}
                    startF={172}
                    durF={16}
                    color={PAPER.accent}
                    strokeWidth={9}
                    style={{ left: 6, top: 44 }}
                  />
                )}
              </div>

              {/* Clean callout strictly below the struck table — zero overlap */}
              {frame >= 176 && (
                <div
                  style={{
                    marginTop: 26,
                    textAlign: 'center',
                    fontFamily: FONT_SERIF,
                    fontSize: 42,
                    fontWeight: 700,
                    color: PAPER.accent,
                    opacity: easeOutCubic(prog(frame, 178, 12)),
                  }}
                >
                  别死背定律表！
                </div>
              )}
            </div>
          )}

          {/* Phase 2: The 3+1 Recipe & Domino Cascade */}
          {frame >= 220 && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 190,
                opacity: p2In,
                transform: `translateY(${lerp(22, 0, p2In).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 44,
                  fontWeight: 700,
                  color: PAPER.ink,
                  lineHeight: 1.35,
                }}
              >
                考场 <span style={{ color: PAPER.accent }}>90%</span> 证明题，只靠这 4 招：
              </div>

              <div
                style={{
                  marginTop: 34,
                  display: 'grid',
                  gridTemplateColumns: '1.25fr 1fr',
                  gap: 24,
                }}
              >
                {/* 3 Triggers */}
                <div
                  style={{
                    padding: '28px 26px',
                    borderRadius: 16,
                    backgroundColor: PAPER.card,
                    border: `2px solid ${PAPER.accent}`,
                    opacity: easeOutQuart(prog(frame, 258, 16)),
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 34,
                      fontWeight: 700,
                      color: PAPER.accent,
                    }}
                  >
                    3 个高频触发器
                  </div>
                  <div
                    style={{
                      marginTop: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      fontFamily: FONT_SANS,
                      fontSize: 27,
                      color: PAPER.ink,
                      fontWeight: 600,
                    }}
                  >
                    <div>
                      <span style={{ color: PAPER.accent, fontFamily: FONT_MONO }}>MP</span> 正推（假言推理）
                    </div>
                    <div>
                      <span style={{ color: PAPER.accent, fontFamily: FONT_MONO }}>MT</span> 倒推（拒取式）
                    </div>
                    <div>
                      <span style={{ color: PAPER.accent, fontFamily: FONT_MONO }}>DS</span> 二选一排除
                    </div>
                  </div>
                </div>

                {/* 1 CP Secret Move */}
                <div
                  style={{
                    padding: '28px 26px',
                    borderRadius: 16,
                    backgroundColor: PAPER.card,
                    border: `2px solid ${PAPER.ink}`,
                    opacity: easeOutQuart(prog(frame, 294, 16)),
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 34,
                      fontWeight: 700,
                      color: PAPER.ink,
                    }}
                  >
                    + 1 个借壳大招
                  </div>
                  <div
                    style={{
                      marginTop: 22,
                      fontFamily: FONT_SANS,
                      fontSize: 27,
                      fontWeight: 600,
                      color: PAPER.ink,
                      lineHeight: 1.5,
                    }}
                  >
                    结论带箭头 <Tex math="C \to D" size={32} color={PAPER.accent} />
                    <br />
                    用 <span style={{ fontFamily: FONT_MONO, color: PAPER.accent }}>CP</span> 把前件借进前提
                  </div>
                </div>
              </div>

              {/* Domino Cascade Visual Preview */}
              {frame >= 332 && (
                <div
                  style={{
                    marginTop: 48,
                    paddingTop: 32,
                    borderTop: `1px solid ${PAPER.ruleStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 24,
                    opacity: easeOutQuart(prog(frame, 334, 14)),
                  }}
                >
                  {[
                    { m: '\\neg z', f: 338 },
                    { m: '\\neg y', f: 356 },
                    { m: '\\neg x', f: 374 },
                    { m: '\\neg w', f: 392 },
                  ].map((d, idx) => (
                    <React.Fragment key={d.m}>
                      <DominoTile
                        math={d.m}
                        surface="paper"
                        frame={frame}
                        enterF={d.f}
                        popStartF={d.f}
                        tone={idx === 3 ? 'accent' : 'normal'}
                        size="md"
                      />
                      {idx < 3 && (
                        <div style={{ opacity: easeOutCubic(prog(frame, d.f + 10, 10)) }}>
                          <Tex math="\Longrightarrow" size={36} color={PAPER.accent} />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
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
 * SCENE 02 — TRIGGERS: 动作 1·30 秒记住 3 个高频触发器 + 2 个开包装（炭黑，0..1170f）
 * ============================================================================ */
export const Scene02Triggers: React.FC<Ep02SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.08, x: 0, y: 20, rx: 3.4, ry: -1.8, rz: 0 },
    { f: 115, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 340, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 545, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 825, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0.4, rz: 0 },
    { f: 1120, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0, rz: 0 },
    { f: 1170, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 0: Hero (0..108)
  const p0Op = easeOutQuart(prog(frame, 4, 14)) * (1 - easeInOutCubic(prog(frame, 94, 14)));
  // Phase 1: MP (109..333)
  const inMP = frame >= 108 && frame < 334;
  // Phase 2: MT (334..538)
  const inMT = frame >= 334 && frame < 539;
  // Phase 3: DS (539..818)
  const inDS = frame >= 539 && frame < 819;
  // Phase 4: Unpack (Simplification + De Morgan, 819..1170)
  const inUnpack = frame >= 819;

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
        {/* Phase 0: 30s Hero */}
        {frame < 110 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              paddingBottom: 150,
              opacity: p0Op,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 32,
                fontWeight: 700,
                color: LAB.gold,
                letterSpacing: '0.1em',
              }}
            >
              动作 01 · 30s 记牢
            </div>
            <div
              style={{
                marginTop: 22,
                fontFamily: FONT_SERIF,
                fontSize: 70,
                fontWeight: 700,
                color: LAB.ink,
              }}
            >
              3 个高频触发器
            </div>
            <div
              style={{
                marginTop: 24,
                fontFamily: FONT_SANS,
                fontSize: 32,
                color: LAB.muted,
              }}
            >
              占考场 <span style={{ color: LAB.accent, fontWeight: 700 }}>90%</span> 推理步骤
            </div>
            <div style={{ marginTop: 36, display: 'flex', gap: 36 }}>
              <Tex math="\text{MP 正推}" size={36} color={LAB.accent} />
              <Tex math="\text{MT 倒推}" size={36} color={LAB.gold} />
              <Tex math="\text{DS 排除}" size={36} color={LAB.ink} />
            </div>
          </div>
        )}

        {/* Phase 1: MP */}
        {inMP && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 230,
              opacity: 1 - easeInOutCubic(prog(frame, 320, 14)),
            }}
          >
            <TriggerDominoStage
              frame={frame}
              stageStartF={109}
              hitStartF={248}
              emitStartF={284}
              numLabel="01"
              zhName="正推"
              ruleName="假言推理"
              abbr="MP"
              handTex="A"
              formulaLeftTex="A"
              formulaOpTex="\to"
              formulaRightTex="B"
              highlightSide="left"
              outTex="B"
              caption={
                <>
                  有 <Tex math="A \to B" size={38} color={LAB.ink} />，手里有{' '}
                  <Tex math="A" size={38} color={LAB.accent} />{' '}
                  <Tex math="\Longrightarrow" size={36} color={LAB.gold} /> 立刻撞出{' '}
                  <Tex math="B" size={38} color={LAB.gold} />
                </>
              }
            />
          </div>
        )}

        {/* Phase 2: MT */}
        {inMT && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 230,
              opacity: 1 - easeInOutCubic(prog(frame, 524, 14)),
            }}
          >
            <TriggerDominoStage
              frame={frame}
              stageStartF={334}
              hitStartF={448}
              emitStartF={484}
              numLabel="02"
              zhName="倒推"
              ruleName="拒取式"
              abbr="MT"
              handTex="\neg B"
              formulaLeftTex="A"
              formulaOpTex="\to"
              formulaRightTex="B"
              highlightSide="right"
              outTex="\neg A"
              caption={
                <>
                  有 <Tex math="A \to B" size={38} color={LAB.ink} />，手里有{' '}
                  <Tex math="\neg B" size={38} color={LAB.accent} />{' '}
                  <Tex math="\Longrightarrow" size={36} color={LAB.gold} /> 立刻倒推出{' '}
                  <Tex math="\neg A" size={38} color={LAB.gold} />
                </>
              }
            />
          </div>
        )}

        {/* Phase 3: DS */}
        {inDS && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 230,
              opacity: 1 - easeInOutCubic(prog(frame, 804, 14)),
            }}
          >
            <TriggerDominoStage
              frame={frame}
              stageStartF={539}
              hitStartF={690}
              emitStartF={760}
              numLabel="03"
              zhName="二选一排除"
              ruleName="析取三段论"
              abbr="DS"
              handTex="\neg A"
              formulaLeftTex="A"
              formulaOpTex="\lor"
              formulaRightTex="B"
              strikeSide="left"
              outTex="B"
              caption={
                <>
                  有 <Tex math="A \lor B" size={38} color={LAB.ink} />，手里有{' '}
                  <Tex math="\neg A" size={38} color={LAB.accent} />{' '}
                  <Tex math="\Longrightarrow" size={36} color={LAB.gold} /> 排除{' '}
                  <Tex math="A" size={38} color={LAB.muted} />，只剩{' '}
                  <Tex math="B" size={38} color={LAB.gold} />！
                </>
              }
            />
          </div>
        )}

        {/* Phase 4: 2 Unpack Actions (Simplification & De Morgan) */}
        {inUnpack && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 175,
              opacity: easeOutQuart(prog(frame, 819, 16)),
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                paddingBottom: 22,
                borderBottom: `1px solid ${LAB.ruleStrong}`,
              }}
            >
              <span style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: LAB.ink }}>
                2 个开包装动作
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.gold, fontWeight: 600 }}>
                把包裹拆成单文字
              </span>
            </div>

            {/* Unpack 1: Simplification */}
            <div
              style={{
                marginTop: 52,
                padding: '34px 34px',
                borderRadius: 16,
                backgroundColor: LAB.card,
                border: `1.5px solid ${LAB.ruleStrong}`,
                opacity: easeOutQuart(prog(frame, 862, 16)),
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: LAB.accent }}>
                  01 · 拆合取包（化简律）
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                  见到「且」直接拆开单拿
                </span>
              </div>
              <div
                style={{
                  marginTop: 34,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 38,
                }}
              >
                <div
                  style={{
                    padding: '20px 34px',
                    borderRadius: 14,
                    border: `2px solid ${LAB.ruleStrong}`,
                    backgroundColor: 'rgba(243,239,231,0.05)',
                  }}
                >
                  <Tex math="A \land B" size={56} color={LAB.ink} />
                </div>
                <Tex math="\Longrightarrow" size={46} color={LAB.accent} />
                <div style={{ display: 'flex', gap: 22 }}>
                  <DominoTile
                    math="A"
                    surface="lab"
                    frame={frame}
                    enterF={912}
                    popStartF={912}
                    tone="gold"
                    size="sm"
                  />
                  <DominoTile
                    math="B"
                    surface="lab"
                    frame={frame}
                    enterF={924}
                    popStartF={924}
                    tone="gold"
                    size="sm"
                  />
                </div>
              </div>
            </div>

            {/* Unpack 2: De Morgan */}
            {frame >= 966 && (
              <div
                style={{
                  marginTop: 36,
                  padding: '34px 34px',
                  borderRadius: 16,
                  backgroundColor: LAB.card,
                  border: `1.5px solid ${LAB.accent}`,
                  opacity: easeOutQuart(prog(frame, 969, 16)),
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: LAB.gold }}>
                    02 · 拆否定括号（德摩根律）
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                    否定号送进去，且变或
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 34,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 34,
                  }}
                >
                  <Tex math="\neg(A \land B)" size={54} color={LAB.ink} />
                  <Tex math="\Longleftrightarrow" size={46} color={LAB.accent} />
                  <span
                    style={{
                      display: 'inline-block',
                      transform: anticipatePop(frame, 1052, 16, { alreadyVisible: true }).transform,
                    }}
                  >
                    <Tex math="\neg A \lor \neg B" size={54} color={LAB.gold} />
                  </span>
                </div>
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
 * SCENE 03 — DIRECT PROOF: 题型 1·直接证明法完整手把手演练（暖纸，0..1510f）
 * 例 1：前提 (¬y ∨ z) ∧ ¬z，x → y，¬(¬x ∧ w)，要证 ¬w
 * ============================================================================ */
export const Scene03DirectProof: React.FC<Ep02SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 220, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: 0.5, rz: 0 },
    { f: 380, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: -0.5, rz: 0 },
    { f: 860, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0.5, rz: 0 },
    { f: 1455, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0, rz: 0 },
    { f: 1510, scale: 1.22, x: 0, y: 16, rx: 3.6, ry: -1.2, rz: 0, ease: 'cushioned' },
  ];

  // Phase 0 (0..364): Problem statement + Golden tip + Oval around ¬z
  const p0Out = easeInOutCubic(prog(frame, 350, 16));
  const p0Op = 1 - p0Out;

  // Phase 1 (366..1510): Two-part clean proof ledger (Stage A: 366..843, Stage B: 844..1510)
  const inStageA = frame >= 366 && frame < 844;
  const inStageB = frame >= 844;

  const stageARows: ProofRowDef[] = [
    {
      step: '①',
      math: '(\\neg y \\lor z) \\land \\neg z',
      reason: '前提引入',
      enterF: 372,
      activeUntilF: 486,
    },
    {
      step: '②',
      math: '\\neg z',
      reason: '① 化简律（拆出单文字）',
      enterF: 486,
      activeUntilF: 619,
    },
    {
      step: '③',
      math: '\\neg y \\lor z',
      reason: '① 化简律',
      enterF: 541,
      activeUntilF: 733,
    },
    {
      step: '④',
      math: '\\neg y',
      reason: '②③ 析取三段论 DS（排除 z）',
      enterF: 733,
      activeUntilF: 844,
    },
  ];

  const stageBRows: ProofRowDef[] = [
    {
      step: '④',
      math: '\\neg y',
      reason: '已得单文字',
      enterF: 844,
      isContext: true,
    },
    {
      step: '⑤',
      math: 'x \\to y',
      reason: '前提引入',
      enterF: 852,
      activeUntilF: 930,
    },
    {
      step: '⑥',
      math: '\\neg x',
      reason: '④⑤ 拒取式 MT（倒推）',
      enterF: 930,
      activeUntilF: 1042,
    },
    {
      step: '⑦',
      math: '\\neg(\\neg x \\land w)',
      reason: '前提引入',
      enterF: 1042,
      activeUntilF: 1213,
    },
    {
      step: '⑧',
      math: 'x \\lor \\neg w',
      reason: '⑦ 德摩根律',
      enterF: 1213,
      activeUntilF: 1359,
    },
    {
      step: '⑨',
      math: '\\neg w',
      reason: '⑥⑧ 析取三段论 DS',
      enterF: 1359,
      isResult: true,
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
        exitStyle="zoom-dive"
        paperTextureSrc={PAPER_TEXTURE}
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 120,
          }}
        >
          {/* Scene Title */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: PAPER.ink }}>
              题型 01 · 直接证明法
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: PAPER.muted }}>要证</span>
              <Tex math="\neg w" size={38} color={PAPER.accent} />
            </div>
          </div>

          {/* Phase 0: Problem Statement + Golden Rule */}
          {p0Op > 0.01 && (
            <div style={{ marginTop: 36, opacity: p0Op }}>
              <div
                style={{
                  padding: '32px 34px',
                  borderRadius: 16,
                  backgroundColor: PAPER.card,
                  border: `1.5px solid ${PAPER.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 28,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 700, color: PAPER.muted }}>
                  例 1 · 已知三条前提：
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 28, color: PAPER.accent, fontWeight: 700 }}>
                    P1
                  </span>
                  <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                    <Tex math="(\neg y \lor z) \land \neg z" size={44} color={PAPER.ink} />
                    {frame >= 295 && (
                      <HandOval
                        width={74}
                        height={62}
                        frame={frame}
                        startF={298}
                        durF={18}
                        color={PAPER.accent}
                        strokeWidth={4.5}
                        style={{ position: 'absolute', right: -6, top: -9 }}
                      />
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 28, color: PAPER.soft, fontWeight: 700 }}>
                    P2
                  </span>
                  <Tex math="x \to y" size={44} color={PAPER.ink} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 28, color: PAPER.soft, fontWeight: 700 }}>
                    P3
                  </span>
                  <Tex math="\neg(\neg x \land w)" size={44} color={PAPER.ink} />
                </div>

                <div
                  style={{
                    paddingTop: 20,
                    borderTop: `1px solid ${PAPER.rule}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                    求证结论：
                  </span>
                  <Tex math="\neg w" size={46} color={PAPER.accent} />
                </div>
              </div>

              {/* Golden Tip */}
              {frame >= 205 && (
                <div
                  style={{
                    marginTop: 42,
                    padding: '26px 30px',
                    borderRadius: 14,
                    backgroundColor: 'rgba(217, 68, 41, 0.08)',
                    borderLeft: `6px solid ${PAPER.accent}`,
                    opacity: easeOutQuart(prog(frame, 208, 16)),
                    transform: `translateY(${lerp(16, 0, easeOutQuart(prog(frame, 208, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                    破题口诀
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontFamily: FONT_SERIF,
                      fontSize: 38,
                      fontWeight: 700,
                      color: PAPER.ink,
                      lineHeight: 1.4,
                    }}
                  >
                    先找最孤单的单个字母，当第 1 张多米诺牌！
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Phase 1: Live Domino Tracker + 2-Stage Clean Proof Table */}
          {frame >= 364 && (
            <div
              style={{
                marginTop: 24,
                opacity: easeOutQuart(prog(frame, 366, 16)),
              }}
            >
              {/* Compact Premises Reference Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 20px',
                  borderRadius: 10,
                  backgroundColor: 'rgba(23, 23, 23, 0.035)',
                  marginBottom: 16,
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted, fontWeight: 600 }}>
                  前提：
                </span>
                <Tex
                  math="(\neg y \lor z) \land \neg z"
                  size={25}
                  color={inStageA ? PAPER.accent : PAPER.soft}
                />
                <Tex
                  math="x \to y"
                  size={25}
                  color={frame >= 844 && frame < 1042 ? PAPER.accent : PAPER.soft}
                />
                <Tex
                  math="\neg(\neg x \land w)"
                  size={25}
                  color={frame >= 1042 ? PAPER.accent : PAPER.soft}
                />
              </div>

              {/* Live Domino Chain */}
              <DominoChainStrip
                frame={frame}
                items={[
                  { math: '\\neg z', unlockF: 486 },
                  { math: '\\neg y', unlockF: 733 },
                  { math: '\\neg x', unlockF: 930 },
                  { math: '\\neg w', unlockF: 1359, final: true },
                ]}
              />

              {/* Stage indicator */}
              <div
                style={{
                  marginTop: 22,
                  marginBottom: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.ink }}>
                  {inStageA ? (
                    '上半程 · 拆包推倒前两张牌'
                  ) : (
                    <>
                      下半程 · 接力推倒终点 <Tex math="\neg w" size={32} color={PAPER.accent} />
                    </>
                  )}
                </span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.accent, fontWeight: 700 }}>
                  {inStageA ? 'STEP ①–④' : 'STEP ④–⑨'}
                </span>
              </div>

              {/* Clean 2-Column Ledger */}
              {inStageA && <ProofLedger rows={stageARows} frame={frame} mathSize={40} rowGap={18} />}
              {inStageB && <ProofLedger rows={stageBRows} frame={frame} mathSize={36} rowGap={13} />}
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
