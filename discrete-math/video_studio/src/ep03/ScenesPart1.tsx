import React from 'react';
import { staticFile } from 'remotion';
import { CANVAS, FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER } from '../vibe/tokens';
import {
  CameraKeyframe,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCheck,
  HandCross,
  HandStrike,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { DualZoneMode, UniverseDualZone } from './FirstOrderPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep03SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK: 破除考场头号冤枉错 (Warm Paper, 0..530f)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep03SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 18, rx: 2.6, ry: -1.3, rz: 0 },
    { f: 250, scale: 1.02, x: 0, y: 0, rx: 1.9, ry: 0.6, rz: 0 },
    { f: 530, scale: 1.01, x: 0, y: -8, rx: 1.6, ry: 0.3, rz: 0 },
  ];

  const titleT = easeOutQuart(prog(frame, 4, 18));
  const sentenceT = easeOutQuart(prog(frame, 90, 18));
  const formulaT = easeOutQuart(prog(frame, 148, 18));
  const statT = easeOutCubic(prog(frame, 294, 16));
  const road1T = easeOutQuart(prog(frame, 386, 16));
  const road2T = easeOutQuart(prog(frame, 446, 16));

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
            top: 158,
          }}
        >
          {/* Editorial Title */}
          <div
            style={{
              opacity: titleT,
              transform: `translateY(${lerp(20, 0, titleT).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 72,
                fontWeight: 700,
                color: PAPER.ink,
                letterSpacing: '-0.02em',
                lineHeight: 1.15,
              }}
            >
              一阶逻辑
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={300} frame={frame} startF={14} durF={18} />
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_SANS,
                fontSize: 30,
                fontWeight: 500,
                color: PAPER.muted,
                letterSpacing: '0.02em',
              }}
            >
              符号化防反铁律 · 前束范式三步法
            </div>
          </div>

          {/* Pitfall Demo: "所有大学生都会编程" -> ∀x(S(x) ∧ P(x)) ✕ */}
          <div
            style={{
              marginTop: 94,
              paddingTop: 44,
              borderTop: `1px solid ${PAPER.ruleStrong}`,
              opacity: sentenceT,
              transform: `translateY(${lerp(22, 0, sentenceT).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 24,
                fontWeight: 600,
                color: PAPER.soft,
                letterSpacing: '0.04em',
              }}
            >
              考场头号冤枉错
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SERIF,
                fontSize: 48,
                fontWeight: 700,
                color: PAPER.ink,
                lineHeight: 1.32,
              }}
            >
              「所有大学生都会编程」
            </div>

            {/* Common Wrong Answer + Vermilion Strike & HandCross */}
            <div
              style={{
                marginTop: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: formulaT,
                transform: `translateY(${lerp(16, 0, formulaT).toFixed(1)}px)`,
              }}
            >
              <div style={{ position: 'relative', display: 'inline-block', padding: '10px 6px' }}>
                <Tex
                  math="\forall x\,\bigl(S(x) \land P(x)\bigr)"
                  size={60}
                  color={frame >= 248 ? PAPER.muted : PAPER.ink}
                />
                <HandStrike
                  width={454}
                  height={66}
                  frame={frame}
                  startF={244}
                  durF={14}
                  color={PAPER.accent}
                  strokeWidth={5.5}
                  style={{ top: 10 }}
                />
              </div>

              <HandCross
                size={68}
                frame={frame}
                startF={252}
                durF={12}
                color={PAPER.accent}
                strokeWidth={6}
              />
            </div>

            {/* 90% Callout */}
            <div
              style={{
                marginTop: 28,
                fontFamily: FONT_SANS,
                fontSize: 30,
                fontWeight: 600,
                color: PAPER.accent,
                opacity: statT,
                transform: `translateY(${lerp(12, 0, statT).toFixed(1)}px)`,
              }}
            >
              90% 的人都栽在这——全称量词绝不能配{' '}
              <Tex math="\land" size={32} color={PAPER.accent} /> ！
            </div>
          </div>

          {/* Two Core Actions Roadmap */}
          <div
            style={{
              marginTop: 72,
              display: 'flex',
              flexDirection: 'column',
              gap: 26,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 20,
                borderBottom: `1px solid ${PAPER.rule}`,
                opacity: road1T,
                transform: `translateY(${lerp(14, 0, road1T).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                  01
                </span>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.ink }}>
                  符号化怎么配
                </span>
              </div>
              <Tex math="\forall \to,\quad \exists \land" size={34} color={PAPER.accent} />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: road2T,
                transform: `translateY(${lerp(14, 0, road2T).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                  02
                </span>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.ink }}>
                  前束范式怎么化
                </span>
              </div>
              <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: PAPER.muted }}>
                换名 → 翻转 → 提前
              </span>
            </div>
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — INTUITION: 全称配 →、存在配 ∧ 为什么不能反？ (Obsidian Lab, 0..1360f)
 * ============================================================================ */
export const Scene02Intuition: React.FC<Ep03SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.1, rz: 0 },
    { f: 390, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0.5, rz: 0 },
    { f: 960, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: -0.4, rz: 0 },
    { f: 1360, scale: 1.01, x: 0, y: 0, rx: 1.6, ry: 0, rz: 0 },
  ];

  // Phase 0: Hero chapter slate (0..186)
  const p0Out = 1 - easeOutCubic(prog(frame, 174, 14));
  const p0Op = easeOutQuart(prog(frame, 6, 16)) * p0Out;

  // Phase 1: Plain-language intro of ∀ and ∃ (186..388)
  const p1In = easeOutQuart(prog(frame, 186, 16));
  const p1Out = 1 - easeOutCubic(prog(frame, 376, 14));
  const p1Op = p1In * p1Out;

  // Phase 2: Persistent Dual-Zone Diagram + Live Formula Verdicts (388..1360)
  const p2In = easeOutQuart(prog(frame, 388, 18));

  let zoneMode: DualZoneMode = 'intro';
  let modeStartF = 392;
  if (frame >= 1210) {
    zoneMode = 'exists_right';
    modeStartF = 1210;
  } else if (frame >= 958) {
    zoneMode = 'exists_wrong';
    modeStartF = 958;
  } else if (frame >= 800) {
    zoneMode = 'all_right';
    modeStartF = 800;
  } else if (frame >= 575) {
    zoneMode = 'all_wrong';
    modeStartF = 575;
  }

  const inUniversalTest = frame >= 575 && frame < 958;
  const inExistentialTest = frame >= 958;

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
        {/* PHASE 0: Hero Chapter Slate */}
        {p0Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 76px',
              opacity: p0Op,
              transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 6, 16))).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 28,
                fontWeight: 700,
                color: LAB.gold,
                letterSpacing: '0.1em',
              }}
            >
              动作 01 · 底层直觉
            </div>
            <div
              style={{
                marginTop: 28,
                display: 'flex',
                alignItems: 'center',
                gap: 32,
              }}
            >
              <Tex math="\forall \;\text{配}\; \to" size={62} color={LAB.gold} />
              <span style={{ fontFamily: FONT_SERIF, fontSize: 42, color: LAB.soft }}>·</span>
              <Tex math="\exists \;\text{配}\; \land" size={62} color={LAB.accent} />
            </div>
            <div
              style={{
                marginTop: 34,
                fontFamily: FONT_SERIF,
                fontSize: 46,
                fontWeight: 700,
                color: LAB.ink,
              }}
            >
              为什么绝对不能反？
            </div>
          </div>
        )}

        {/* PHASE 1: Plain-Language Quantifier Translation (∀ / ∃) */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 290,
              opacity: p1Op,
              transform: `translateY(${lerp(16, 0, p1In).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                textAlign: 'center',
                fontFamily: FONT_SANS,
                fontSize: 28,
                fontWeight: 600,
                color: LAB.muted,
                marginBottom: 56,
              }}
            >
              先把两个符号翻译成人话
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 36 }}>
              {/* ∀ Card */}
              <div
                style={{
                  borderRadius: 16,
                  border: `1.5px solid rgba(215, 179, 108, 0.35)`,
                  backgroundColor: 'rgba(215, 179, 108, 0.06)',
                  padding: '54px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: easeOutQuart(prog(frame, 190, 16)),
                }}
              >
                <Tex math="\forall" size={126} color={LAB.gold} />
                <div
                  style={{
                    marginTop: 28,
                    fontFamily: FONT_SERIF,
                    fontSize: 44,
                    fontWeight: 700,
                    color: LAB.ink,
                  }}
                >
                  念「任意」
                </div>
                <div
                  style={{
                    marginTop: 14,
                    fontFamily: FONT_SANS,
                    fontSize: 28,
                    color: LAB.gold,
                    fontWeight: 600,
                  }}
                >
                  指所有、每一个
                </div>
              </div>

              {/* ∃ Card */}
              <div
                style={{
                  borderRadius: 16,
                  border: `1.5px solid rgba(229, 75, 48, 0.38)`,
                  backgroundColor: 'rgba(229, 75, 48, 0.07)',
                  padding: '54px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: easeOutQuart(prog(frame, 280, 16)),
                }}
              >
                <Tex math="\exists" size={126} color={LAB.accent} />
                <div
                  style={{
                    marginTop: 28,
                    fontFamily: FONT_SERIF,
                    fontSize: 44,
                    fontWeight: 700,
                    color: LAB.ink,
                  }}
                >
                  念「存在」
                </div>
                <div
                  style={{
                    marginTop: 14,
                    fontFamily: FONT_SANS,
                    fontSize: 28,
                    color: LAB.accent,
                    fontWeight: 600,
                  }}
                >
                  指至少有一个
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PHASE 2: Persistent Dual-Zone Diagram ("大学生 + 一只猫") + Live Formula Verdicts */}
        {frame >= 386 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 126,
              opacity: p2In,
            }}
          >
            {/* Persistent Dual-Zone Model */}
            <UniverseDualZone
              frame={frame}
              enterStartF={390}
              studentRevealF={482}
              catRevealF={516}
              mode={zoneMode}
              modeStartF={modeStartF}
            />

            {/* Lower Live Formula & Verdict Ledger */}
            <div
              style={{
                marginTop: 42,
                paddingTop: 34,
                borderTop: `1px solid ${LAB.ruleStrong}`,
              }}
            >
              {/* Intro Legend (388..574) */}
              {frame < 575 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 24,
                    opacity: easeOutCubic(prog(frame, 440, 16)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: LAB.ink }}>
                    先设两个谓词：
                  </div>
                  <div style={{ display: 'flex', gap: 56, alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <Tex math="S(x)" size={38} color={LAB.gold} />
                      <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.muted }}>
                        x 是大学生
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <Tex math="P(x)" size={38} color={LAB.ink} />
                      <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.muted }}>
                        x 会编程
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Act A: Universal Quantifier Test (575..957) */}
              {inUniversalTest && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 30,
                    opacity: easeOutQuart(prog(frame, 576, 14)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: LAB.ink }}>
                    句 1：「所有大学生都会编程」
                  </div>

                  {/* Wrong ∀ ∧ */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingBottom: 24,
                      borderBottom: `1px solid ${LAB.rule}`,
                    }}
                  >
                    <div>
                      <Tex
                        math="\forall x\,\bigl(S(x) \land P(x)\bigr)"
                        size={48}
                        color={frame >= 800 ? LAB.soft : LAB.accent}
                      />
                      <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 25, color: frame >= 800 ? LAB.soft : LAB.muted }}>
                        万物既当大学生又编程 → 连猫都被迫当学生（必假）
                      </div>
                    </div>
                    <HandCross
                      size={50}
                      frame={frame}
                      startF={688}
                      durF={12}
                      color={LAB.accent}
                      strokeWidth={5.2}
                    />
                  </div>

                  {/* Right ∀ → */}
                  {frame >= 798 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutQuart(prog(frame, 800, 16)),
                        transform: `translateY(${lerp(14, 0, easeOutQuart(prog(frame, 800, 16))).toFixed(1)}px)`,
                      }}
                    >
                      <div>
                        <Tex
                          math="\forall x\,\bigl(S(x) \to P(x)\bigr)"
                          size={50}
                          color={LAB.gold}
                        />
                        <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: LAB.ink }}>
                          只要是大学生就会编程，猫不归它管！
                        </div>
                      </div>
                      <HandCheck
                        size={52}
                        frame={frame}
                        startF={828}
                        durF={12}
                        color={LAB.gold}
                        strokeWidth={5.5}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Act B: Existential Quantifier Test (958..1360) */}
              {inExistentialTest && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 30,
                    opacity: easeOutQuart(prog(frame, 960, 14)),
                  }}
                >
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: LAB.ink }}>
                    句 2：「有些大学生会编程」
                  </div>

                  {/* Wrong ∃ → */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingBottom: 24,
                      borderBottom: `1px solid ${LAB.rule}`,
                    }}
                  >
                    <div>
                      <Tex
                        math="\exists x\,\bigl(S(x) \to P(x)\bigr)"
                        size={48}
                        color={frame >= 1210 ? LAB.soft : LAB.accent}
                      />
                      <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 25, color: frame >= 1210 ? LAB.soft : LAB.muted }}>
                        有一只猫让 <Tex math="S(x)=0" size={26} color={LAB.accent} />，蕴含自动为真（废话！）
                      </div>
                    </div>
                    <HandCross
                      size={50}
                      frame={frame}
                      startF={1120}
                      durF={12}
                      color={LAB.accent}
                      strokeWidth={5.2}
                    />
                  </div>

                  {/* Right ∃ ∧ */}
                  {frame >= 1210 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutQuart(prog(frame, 1212, 16)),
                        transform: `translateY(${lerp(14, 0, easeOutQuart(prog(frame, 1212, 16))).toFixed(1)}px)`,
                      }}
                    >
                      <div>
                        <Tex
                          math="\exists x\,\bigl(S(x) \land P(x)\bigr)"
                          size={50}
                          color={LAB.gold}
                        />
                        <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: LAB.ink }}>
                          至少挑出一个，既是大学生又会编程！
                        </div>
                      </div>
                      <HandCheck
                        size={52}
                        frame={frame}
                        startF={1242}
                        durF={12}
                        color={LAB.gold}
                        strokeWidth={5.5}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — SYMBOLIZE & ORDER: 自然语言翻译与量词顺序 (Warm Paper, 0..1190f)
 * ============================================================================ */
export const Scene03Symbolize: React.FC<Ep03SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.1, rz: 0 },
    { f: 610, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 1190, scale: 1.01, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  // Phase 0: Chapter title (0..130)
  const p0Out = 1 - easeOutCubic(prog(frame, 118, 14));
  const p0Op = easeOutQuart(prog(frame, 6, 16)) * p0Out;

  // Phase 1: Example 1a — Negation-nested translation (130..606)
  const p1In = easeOutQuart(prog(frame, 130, 16));
  const p1Out = 1 - easeOutCubic(prog(frame, 594, 14));
  const p1Op = p1In * p1Out;

  // Phase 2: Example 1b — Quantifier Order Battle (606..1190)
  const p2In = easeOutQuart(prog(frame, 606, 16));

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
        {/* PHASE 0: Title Card */}
        {p0Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'center',
              padding: `0 ${CANVAS.marginX}px`,
              opacity: p0Op,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.06em' }}>
              题型 01
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_SERIF,
                fontSize: 64,
                fontWeight: 700,
                color: PAPER.ink,
                lineHeight: 1.24,
              }}
            >
              自然语言翻译
              <br />
              与量词顺序生死战
            </div>
            <div style={{ marginTop: 16 }}>
              <HandUnderline width={420} frame={frame} startF={24} durF={18} />
            </div>
          </div>
        )}

        {/* PHASE 1: Example 1a — "并非所有会飞的动物都是鸟" */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 158,
              opacity: p1Op,
              transform: `translateY(${lerp(18, 0, p1In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
              例 1a · 带否定嵌套翻译
            </div>
            <div
              style={{
                marginTop: 16,
                fontFamily: FONT_SERIF,
                fontSize: 48,
                fontWeight: 700,
                color: PAPER.ink,
                lineHeight: 1.32,
              }}
            >
              「并非所有会飞的动物都是鸟」
            </div>

            {/* Predicate Legend */}
            {frame >= 244 && (
              <div
                style={{
                  marginTop: 42,
                  padding: '22px 0',
                  borderTop: `1px solid ${PAPER.ruleStrong}`,
                  borderBottom: `1px solid ${PAPER.rule}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 246, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Tex math="A(x)" size={34} color={PAPER.accent} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>是动物</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Tex math="F(x)" size={34} color={PAPER.accent} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>会飞</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Tex math="B(x)" size={34} color={PAPER.accent} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>是鸟</span>
                </div>
              </div>
            )}

            {/* Step 1: Direct word-order translation */}
            {frame >= 352 && (
              <div
                style={{
                  marginTop: 52,
                  opacity: easeOutQuart(prog(frame, 354, 18)),
                  transform: `translateY(${lerp(16, 0, easeOutQuart(prog(frame, 354, 18))).toFixed(1)}px)`,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: PAPER.muted, marginBottom: 18 }}>
                  写法 1 · 顺语序：全称配 <Tex math="\to" size={26} color={PAPER.accent} />，最前加{' '}
                  <Tex math="\neg" size={26} color={PAPER.accent} />
                </div>
                <div style={{ position: 'relative', display: 'inline-block', padding: '8px 4px' }}>
                  <HighlightSweep
                    frame={frame}
                    startF={370}
                    durF={18}
                    style={{ left: -2, top: 10, width: 42, height: 44 }}
                  />
                  <Tex
                    math="{\color{#D94429}\neg}\,\forall x\,\bigl((A(x) \land F(x)) \to B(x)\bigr)"
                    size={46}
                    color={PAPER.ink}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Equivalent existential form */}
            {frame >= 466 && (
              <div
                style={{
                  marginTop: 54,
                  paddingTop: 40,
                  borderTop: `1px solid ${PAPER.rule}`,
                  opacity: easeOutQuart(prog(frame, 468, 18)),
                  transform: `translateY(${lerp(16, 0, easeOutQuart(prog(frame, 468, 18))).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
                  <Tex math="\Longleftrightarrow" size={32} color={PAPER.accent} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: PAPER.accent }}>
                    等价写法 · 至少有一种会飞的动物不是鸟
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex
                    math="\exists x\,\bigl(A(x) \land F(x) \land \neg B(x)\bigr)"
                    size={46}
                    color={PAPER.accent}
                  />
                  <HandCheck size={46} frame={frame} startF={516} durF={12} color={PAPER.accent} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* PHASE 2: Example 1b — Quantifier Order Battle on Z+ */}
        {frame >= 604 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 152,
              opacity: p2In,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                例 1b · 量词顺序生死战
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                个体域：正整数 <Tex math="\mathbb{Z}^+" size={26} color={PAPER.ink} />
              </span>
            </div>

            {/* Case 1: ∀x ∃y (y > x) — TRUE */}
            <div
              style={{
                marginTop: 44,
                paddingBottom: 42,
                borderBottom: `1px solid ${PAPER.ruleStrong}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Tex math="\forall x\,\exists y\,(y > x)" size={58} color={PAPER.ink} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: easeOutCubic(prog(frame, 812, 14)) }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                    真
                  </span>
                  <HandCheck size={46} frame={frame} startF={816} durF={12} color={PAPER.accent} />
                </div>
              </div>

              <div
                style={{
                  marginTop: 22,
                  fontFamily: FONT_SERIF,
                  fontSize: 34,
                  fontWeight: 600,
                  color: PAPER.ink,
                  opacity: easeOutCubic(prog(frame, 734, 16)),
                }}
              >
                每个正整数，都能找到比它大的数
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontFamily: FONT_SANS,
                  fontSize: 27,
                  color: PAPER.muted,
                  opacity: easeOutCubic(prog(frame, 808, 16)),
                }}
              >
                你给我任意 <Tex math="x" size={28} color={PAPER.ink} />，我就选{' '}
                <Tex math="y = x + 1" size={32} color={PAPER.accent} />，永远成立
              </div>
            </div>

            {/* Case 2: ∃y ∀x (y > x) — FALSE */}
            {frame >= 874 && (
              <div
                style={{
                  marginTop: 44,
                  paddingBottom: 42,
                  borderBottom: `1px solid ${PAPER.rule}`,
                  opacity: easeOutQuart(prog(frame, 876, 18)),
                  transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 876, 18))).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex math="\exists y\,\forall x\,(y > x)" size={58} color={PAPER.accent} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: easeOutCubic(prog(frame, 1034, 14)) }}>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                      假
                    </span>
                    <HandCross size={46} frame={frame} startF={1038} durF={12} color={PAPER.accent} />
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 22,
                    fontFamily: FONT_SERIF,
                    fontSize: 34,
                    fontWeight: 600,
                    color: PAPER.ink,
                    opacity: easeOutCubic(prog(frame, 976, 16)),
                  }}
                >
                  存在一个「巨无霸数」，比所有正整数都大
                </div>
                <div
                  style={{
                    marginTop: 14,
                    fontFamily: FONT_SANS,
                    fontSize: 27,
                    color: PAPER.muted,
                    opacity: easeOutCubic(prog(frame, 1028, 16)),
                  }}
                >
                  正整数没有最大数，根本不存在
                </div>
              </div>
            )}

            {/* Punchline */}
            {frame >= 1106 && (
              <div
                style={{
                  marginTop: 40,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 1108, 16)),
                }}
              >
                <Tex math="\forall x\,\exists y \;\not\Longleftrightarrow\; \exists y\,\forall x" size={40} color={PAPER.accent} />
                <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.ink }}>
                  顺序绝不能换
                </span>
              </div>
            )}
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
