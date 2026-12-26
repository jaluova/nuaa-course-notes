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
  asymmetricSlide,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import {
  EditorialSubtitle,
  HandCheck,
  HandCross,
  HandOval,
  HandStrike,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { BitSwitchRow, MathTerm, SlotBar8, SlotBar8Item, Tex } from './MathPrimitives';

export interface Ep01SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK: 为什么老把主析取/主合取写反？只需要看懂 8 个开关
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep01SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.07, x: 8, y: 42, rx: 4.0, ry: -2.8, rz: -0.3 },
    { f: 110, scale: 1.02, x: 0, y: 12, rx: 2.8, ry: -1.0, rz: 0 },
    { f: 195, scale: 1.06, x: 0, y: -22, rx: 3.4, ry: 2.0, rz: 0.2 },
    { f: 330, scale: 1.03, x: 0, y: -10, rx: 2.4, ry: 0.6, rz: 0 },
    { f: 400, scale: 1.01, x: 0, y: -42, rx: 2.0, ry: -1.0, rz: 0 },
    { f: 530, scale: 1.05, x: 0, y: -26, rx: 2.8, ry: 0, rz: 0 },
    { f: 570, scale: 1.36, x: 0, y: 30, rx: 5.4, ry: -2.0, rz: 0, ease: 'cushioned' },
  ];

  const titleSettle = easeOutQuart(prog(frame, 0, 18));
  const mistakeExit = easeInOutCubic(prog(frame, 338, 28));
  const mistakeOp = (1 - mistakeExit) * easeOutQuart(prog(frame, 70, 20));
  const q1T = easeOutCubic(prog(frame, 196, 16));
  const q2T = easeOutCubic(prog(frame, 268, 16));
  const switchReveal = easeOutQuart(prog(frame, 392, 22));
  const big8Pop = anticipatePop(frame, 394, 18, {
    dipScale: 0.92,
    overshootScale: 1.06,
    crouchY: 6,
  });

  const activeWave = frame >= 475 ? Math.floor(((frame - 475) / 8) % 8) : -1;
  const slots: SlotBar8Item[] = Array.from({ length: 8 }, (_, idx) => ({
    idx,
    state: idx === activeWave ? 'vermilion' : 'neutral',
  }));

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
        {/* Editorial Hero Title directly on warm paper */}
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 158,
            opacity: lerp(0.85, 1, titleSettle) * (1 - easeInOutCubic(prog(frame, 366, 22))),
            transform: `translateY(${lerp(18, 0, titleSettle).toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 70,
              fontWeight: 700,
              color: PAPER.ink,
              letterSpacing: '-0.02em',
              lineHeight: 1.18,
            }}
          >
            主析取 <span style={{ color: PAPER.soft, fontWeight: 400 }}>/</span> 主合取范式
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={540} frame={frame} startF={24} durF={24} strokeWidth={4.8} />
          </div>
        </div>

        {/* Phase A: Authentic exam scratch-paper confusion with real LaTeX */}
        {mistakeOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 396,
              opacity: mistakeOp,
              transform: `translateY(${(mistakeExit * -24).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                padding: '42px 44px',
                backgroundColor: PAPER.card,
                border: `1px solid ${PAPER.ruleStrong}`,
                borderRadius: 12,
                boxShadow: '0 14px 36px rgba(23, 23, 23, 0.05)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Tex math="\neg p \land q \land \neg r" size={56} color={PAPER.ink} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <Tex math="= m_5\,?" size={48} color={PAPER.muted} />
                  <HandCross size={52} frame={frame} startF={148} durF={12} color={PAPER.accent} />
                </div>
              </div>

              <div style={{ height: 1, backgroundColor: PAPER.rule, margin: '34px 0' }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    opacity: q1T,
                    transform: `translateX(${lerp(-18, 0, q1T).toFixed(1)}px)`,
                    fontFamily: FONT_SERIF,
                    fontSize: 40,
                    fontWeight: 700,
                    color: PAPER.ink,
                  }}
                >
                  <Tex math="\neg p" size={44} color={PAPER.ink} />
                  <span>到底记</span>
                  <Tex math="0" size={44} color={PAPER.accent} />
                  <span>还是记</span>
                  <Tex math="1" size={44} color={PAPER.accent} />
                  <span>？</span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    opacity: q2T,
                    transform: `translateX(${lerp(-18, 0, q2T).toFixed(1)}px)`,
                    fontFamily: FONT_SERIF,
                    fontSize: 40,
                    fontWeight: 700,
                    color: PAPER.ink,
                  }}
                >
                  <span>外面用</span>
                  <Tex math="\land" size={44} color={PAPER.accent} />
                  <span>还是用</span>
                  <Tex math="\lor" size={44} color={PAPER.accent} />
                  <span>？</span>
                </div>
              </div>
            </div>

            {frame >= 320 && (
              <div style={{ marginTop: 46, display: 'flex', justifyContent: 'center' }}>
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 46, fontWeight: 700, color: PAPER.muted }}>
                    死背十遍口诀
                  </span>
                  <HandStrike
                    width={296}
                    frame={frame}
                    startF={336}
                    durF={16}
                    color={PAPER.accent}
                    strokeWidth={5.2}
                    style={{ position: 'absolute', left: -8, top: 20 }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase B: 3 propositions = 8 binary switches */}
        {frame >= 384 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 290,
              opacity: switchReveal,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 136,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: PAPER.accent,
                  transform: `scale(${big8Pop.scale.toFixed(4)}) translateY(${big8Pop.y.toFixed(1)}px)`,
                }}
              >
                8
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: PAPER.ink, lineHeight: 1.1 }}>
                  个真假开关
                </div>
                <Tex math="(p, q, r) \in \{0, 1\}^3,\quad 2^3 = 8" size={32} color={PAPER.muted} />
              </div>
            </div>

            <div style={{ marginTop: 72 }}>
              <SlotBar8
                surface="paper"
                frame={frame}
                items={slots}
                enterStartF={412}
                showBits={true}
                labelLeft="全部 8 种赋值组合"
                labelRight="000 → 111"
              />
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — INTUITION: 30 秒看透极小项 / 极大项本质 + 0–7 互为补集
 * ============================================================================ */
export const Scene02Intuition: React.FC<Ep01SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.14, x: 0, y: 36, rx: 4.2, ry: -2.8, rz: 0 },
    { f: 95, scale: 1.03, x: 0, y: 8, rx: 2.6, ry: -1.0, rz: 0 },
    { f: 325, scale: 1.12, x: 8, y: -32, rx: 3.8, ry: 2.0, rz: 0.15 },
    { f: 500, scale: 1.06, x: 0, y: -62, rx: 2.8, ry: 0, rz: 0 },
    { f: 618, scale: 1.02, x: 0, y: 12, rx: 2.2, ry: -1.6, rz: 0 },
    { f: 910, scale: 1.12, x: -8, y: -32, rx: 3.8, ry: -2.0, rz: -0.15 },
    { f: 1125, scale: 1.01, x: 0, y: 0, rx: 2.0, ry: 0.8, rz: 0 },
    { f: 1300, scale: 1.04, x: 0, y: -24, rx: 2.6, ry: 0, rz: 0 },
    { f: 1440, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const p1In = easeOutQuart(prog(frame, 88, 18));
  const p1Out = easeInOutCubic(prog(frame, 594, 22));
  const p1Op = p1In * (1 - p1Out);

  const p2In = easeOutQuart(prog(frame, 616, 20));
  const p2Out = easeInOutCubic(prog(frame, 1106, 20));
  const p2Op = p2In * (1 - p2Out);

  const p3In = easeOutQuart(prog(frame, 1124, 20));

  const m2Pop = anticipatePop(frame, 495, 16, { dipScale: 0.92, overshootScale: 1.08, crouchY: 4 });
  const M2Pop = anticipatePop(frame, 1024, 16, { dipScale: 0.92, overshootScale: 1.08, crouchY: 4 });

  const compReveal = frame >= 1310;
  const compMinterms = new Set([2, 3, 5, 7]);
  const compSlots: SlotBar8Item[] = Array.from({ length: 8 }, (_, idx) => ({
    idx,
    state: compReveal ? (compMinterms.has(idx) ? 'vermilion' : 'taken') : 'neutral',
    popStartF: compReveal && compMinterms.has(idx) ? 1312 + idx * 4 : undefined,
    tagTex: compReveal ? (compMinterms.has(idx) ? `m_{${idx}}` : `M_{${idx}}`) : undefined,
  }));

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
        {/* Intro title pulse (f=0..92) */}
        {frame < 105 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              paddingBottom: 140,
              opacity: easeOutQuart(prog(frame, 8, 16)) * (1 - easeInOutCubic(prog(frame, 76, 18))),
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 120, fontWeight: 700, color: LAB.accent, lineHeight: 1 }}>
              30s
            </div>
            <div style={{ marginTop: 22, fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: LAB.ink }}>
              看透极小项与极大项
            </div>
            <div style={{ marginTop: 20 }}>
              <Tex math="m_i \quad \longleftrightarrow \quad M_i" size={44} color={LAB.muted} />
            </div>
          </div>
        )}

        {/* PHASE 1: MINTERM m_2 */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 165,
              opacity: p1Op,
              transform: `translateY(${lerp(20, 0, p1In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, fontFamily: FONT_SERIF, fontSize: 62, fontWeight: 700, color: LAB.ink }}>
                <span>极小项</span>
                <MathTerm kind="m" idx={2} size={64} color={LAB.accent} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: LAB.accent }}>
                <span>内部全是「且</span>
                <Tex math="\land" size={30} color={LAB.accent} />
                <span>」</span>
              </div>
            </div>

            <div
              style={{
                marginTop: 26,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: FONT_SANS,
                fontSize: 30,
                color: LAB.muted,
                opacity: easeOutCubic(prog(frame, 228, 16)),
              }}
            >
              <span>想让合取式</span>
              <Tex math="m_2 = 1" size={34} color={LAB.ink} />
              <span>（成真），每一项都必须为 1</span>
            </div>

            <div style={{ marginTop: 72 }}>
              <BitSwitchRow
                frame={frame}
                joinTex="\land"
                entries={[
                  { literalTex: '\\neg p', varName: 'p', bit: 0, revealF: 332, accentBit: true },
                  { literalTex: 'q', varName: 'q', bit: 1, revealF: 382, accentBit: false },
                  { literalTex: '\\neg r', varName: 'r', bit: 0, revealF: 432, accentBit: true },
                ]}
              />
            </div>

            {frame >= 488 && (
              <div
                style={{
                  marginTop: 76,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 28,
                  opacity: m2Pop.opacity,
                  transform: `scale(${m2Pop.scale.toFixed(4)}) translateY(${m2Pop.y.toFixed(1)}px)`,
                }}
              >
                <Tex math="(010)_2" size={64} color={LAB.ink} />
                <Tex math="\Longrightarrow" size={42} color={LAB.soft} />
                <div style={{ position: 'relative', padding: '12px 30px' }}>
                  <MathTerm kind="m" idx={2} size={82} color={LAB.accent} />
                  <HandOval
                    width={186}
                    height={124}
                    frame={frame}
                    startF={506}
                    durF={18}
                    color={LAB.accent}
                    strokeWidth={4.5}
                    style={{ position: 'absolute', left: -12, top: -8 }}
                  />
                </div>
                <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>
                  否定记 0 · 唯一成真
                </span>
              </div>
            )}
          </div>
        )}

        {/* PHASE 2: MAXTERM M_2 */}
        {p2Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 165,
              opacity: p2Op,
              transform: `translateY(${lerp(20, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, fontFamily: FONT_SERIF, fontSize: 62, fontWeight: 700, color: LAB.ink }}>
                <span>极大项</span>
                <MathTerm kind="M" idx={2} size={64} color={LAB.gold} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: LAB.gold }}>
                <span>内部全是「或</span>
                <Tex math="\lor" size={30} color={LAB.gold} />
                <span>」</span>
              </div>
            </div>

            <div
              style={{
                marginTop: 26,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: FONT_SANS,
                fontSize: 30,
                color: LAB.muted,
                opacity: easeOutCubic(prog(frame, 800, 16)),
              }}
            >
              <span>想让析取式</span>
              <Tex math="M_2 = 0" size={34} color={LAB.ink} />
              <span>（成假），每一项都必须为 0</span>
            </div>

            <div style={{ marginTop: 72 }}>
              <BitSwitchRow
                frame={frame}
                joinTex="\lor"
                entries={[
                  { literalTex: 'p', varName: 'p', bit: 0, revealF: 912, accentBit: false },
                  { literalTex: '\\neg q', varName: 'q', bit: 1, revealF: 956, accentBit: true },
                  { literalTex: 'r', varName: 'r', bit: 0, revealF: 998, accentBit: false },
                ]}
              />
            </div>

            {frame >= 1020 && (
              <div
                style={{
                  marginTop: 76,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 28,
                  opacity: M2Pop.opacity,
                  transform: `scale(${M2Pop.scale.toFixed(4)}) translateY(${M2Pop.y.toFixed(1)}px)`,
                }}
              >
                <Tex math="(010)_2" size={64} color={LAB.ink} />
                <Tex math="\Longrightarrow" size={42} color={LAB.soft} />
                <div style={{ position: 'relative', padding: '12px 30px' }}>
                  <MathTerm kind="M" idx={2} size={82} color={LAB.gold} />
                  <HandOval
                    width={196}
                    height={124}
                    frame={frame}
                    startF={1048}
                    durF={18}
                    color={LAB.accent}
                    strokeWidth={4.5}
                    style={{ position: 'absolute', left: -8, top: -8 }}
                  />
                </div>
                <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>
                  否定记 1 · 唯一成假
                </span>
              </div>
            )}
          </div>
        )}

        {/* PHASE 3: COMPLEMENT LAW ON 8-SLOT BAR */}
        {frame >= 1122 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 225,
              opacity: p3In,
              transform: `translateY(${lerp(20, 0, p3In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 28 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.accent }}>
                  极小项盯成真
                </div>
                <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>主析取</span>
                  <Tex math="= \bigvee m_i" size={34} color={LAB.ink} />
                </div>
              </div>
              <div style={{ width: 1, height: 118, backgroundColor: LAB.ruleStrong }} />
              <div style={{ flex: 1, paddingLeft: 12, opacity: easeOutCubic(prog(frame, 1222, 16)) }}>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
                  极大项盯成假
                </div>
                <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>主合取</span>
                  <Tex math="= \bigwedge M_j" size={34} color={LAB.ink} />
                </div>
              </div>
            </div>

            <div style={{ marginTop: 96 }}>
              <SlotBar8
                surface="lab"
                frame={frame}
                items={compSlots}
                enterStartF={1294}
                showBits={true}
                labelLeft="0–7 全部 8 个坑位"
                labelRight={<Tex math="\{i\} \sqcup \{j\} = \{0,1,\dots,7\}" size={26} color={LAB.accent} />}
              />
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — METHOD 1: 题型一 · 公式求主范式 (¬p→q) ∧ (p→r)
 * ============================================================================ */
export const Scene03Method1: React.FC<Ep01SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.06, x: 0, y: 28, rx: 3.0, ry: -1.8, rz: 0 },
    { f: 205, scale: 1.02, x: 0, y: 12, rx: 2.4, ry: 0, rz: 0 },
    { f: 505, scale: 1.05, x: 0, y: 4, rx: 3.0, ry: 1.8, rz: 0.15 },
    { f: 675, scale: 1.02, x: 0, y: -8, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 900, scale: 1.04, x: 0, y: -16, rx: 2.8, ry: 1.5, rz: 0 },
    { f: 1230, scale: 1.04, x: 0, y: -38, rx: 2.8, ry: -1.5, rz: 0 },
    { f: 1475, scale: 1.01, x: 0, y: -20, rx: 2.0, ry: 0, rz: 0 },
    { f: 1750, scale: 1.01, x: 0, y: -20, rx: 2.0, ry: 0, rz: 0 },
  ];

  const introExit = easeInOutCubic(prog(frame, 188, 22));
  const step1In = easeOutQuart(prog(frame, 200, 18));
  const step1Out = easeInOutCubic(prog(frame, 804, 22));
  const step1Op = step1In * (1 - step1Out);

  const step2In = easeOutQuart(prog(frame, 820, 20));
  const step2Out = easeInOutCubic(prog(frame, 1456, 22));
  const step2Op = step2In * (1 - step2Out);

  const step3In = easeOutQuart(prog(frame, 1472, 20));

  const leftMorphT = easeOutCubic(prog(frame, 506, 24));
  const rightMorphT = easeOutCubic(prog(frame, 584, 24));

  const takenSet = new Set([0, 1, 4, 6]);
  const showTaken = frame >= 1515;
  const showRem = frame >= 1592;
  const slots: SlotBar8Item[] = Array.from({ length: 8 }, (_, idx) => {
    const isM = takenSet.has(idx);
    let state: SlotBar8Item['state'] = 'neutral';
    if (isM && showTaken) state = 'taken';
    if (!isM && showRem) state = 'vermilion';
    return {
      idx,
      state,
      popStartF: !isM && showRem ? 1594 + idx * 3 : undefined,
      tagTex: isM && showTaken ? `M_{${idx}}` : !isM && showRem ? `m_{${idx}}` : undefined,
    };
  });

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
        {/* Opening Title Stamp */}
        {introExit < 0.99 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 460,
              opacity: easeOutQuart(prog(frame, 6, 16)) * (1 - introExit),
              transform: `translateY(${(introExit * -30).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.08em' }}>
              题型 01
            </div>
            <div style={{ marginTop: 14, fontFamily: FONT_SERIF, fontSize: 72, fontWeight: 700, color: PAPER.ink, lineHeight: 1.16 }}>
              给公式，求两个主范式
            </div>
            <div style={{ marginTop: 12 }}>
              <HandUnderline width={420} frame={frame} startF={32} durF={22} />
            </div>
          </div>
        )}

        {/* Lightweight context LaTeX header */}
        {frame >= 200 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 138,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: easeOutQuart(prog(frame, 200, 16)),
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.muted }}>例 1</span>
              <Tex math="A = (\neg p \to q) \land (p \to r)" size={38} color={PAPER.ink} />
            </div>
            <Tex math="(p, q, r)" size={28} color={PAPER.soft} />
          </div>
        )}

        {/* STEP 1: Eliminate -> with crisp KaTeX */}
        {step1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 285,
              opacity: step1Op,
              transform: `translateY(${(-step1Out * 24).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                fontFamily: FONT_SANS,
                fontSize: 28,
                fontWeight: 600,
                color: PAPER.accent,
                opacity: easeOutCubic(prog(frame, 398, 16)),
              }}
            >
              <span>第一步 · 消蕴含</span>
              <Tex math="P \to Q \iff \neg P \lor Q" size={32} color={PAPER.accent} />
            </div>

            <div
              style={{
                marginTop: 52,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
              }}
            >
              <span style={{ opacity: lerp(1, 0.30, leftMorphT) }}>
                <Tex math="(\neg p \to q)" size={62} color={PAPER.ink} />
              </span>
              <Tex math="\land" size={52} color={PAPER.muted} />
              <span style={{ opacity: lerp(1, 0.30, rightMorphT) }}>
                <Tex math="(p \to r)" size={62} color={PAPER.ink} />
              </span>
            </div>

            <div
              style={{
                marginTop: 26,
                display: 'flex',
                justifyContent: 'center',
                gap: 260,
              }}
            >
              <span style={{ opacity: leftMorphT }}>
                <Tex math="\Downarrow" size={38} color={PAPER.accent} />
              </span>
              <span style={{ opacity: rightMorphT }}>
                <Tex math="\Downarrow" size={38} color={PAPER.accent} />
              </span>
            </div>

            <div
              style={{
                marginTop: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
              }}
            >
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  opacity: leftMorphT,
                  transform: `translateY(${lerp(-16, 0, leftMorphT).toFixed(1)}px)`,
                }}
              >
                <HighlightSweep frame={frame} startF={680} durF={18} style={{ left: -8, right: -8, bottom: 2, height: 28, zIndex: 0 }} />
                <span style={{ position: 'relative', zIndex: 1 }}>
                  <Tex math="(p \lor q)" size={68} color={PAPER.ink} />
                </span>
              </span>
              <span style={{ opacity: Math.min(leftMorphT, rightMorphT) }}>
                <Tex math="\land" size={56} color={PAPER.accent} />
              </span>
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  opacity: rightMorphT,
                  transform: `translateY(${lerp(-16, 0, rightMorphT).toFixed(1)}px)`,
                }}
              >
                <HighlightSweep frame={frame} startF={700} durF={18} style={{ left: -8, right: -8, bottom: 2, height: 28, zIndex: 0 }} />
                <span style={{ position: 'relative', zIndex: 1 }}>
                  <Tex math="(\neg p \lor r)" size={68} color={PAPER.ink} />
                </span>
              </span>
            </div>

            {frame >= 676 && (
              <div
                style={{
                  marginTop: 72,
                  textAlign: 'center',
                  opacity: easeOutCubic(prog(frame, 676, 18)),
                }}
              >
                <div style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                  已是「合取套析取」 →{' '}
                  <span style={{ color: PAPER.accent }}>顺手先求主合取</span>
                </div>
                <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>
                  <span>极大项编码：</span>
                  <Tex math="p \mapsto 0,\quad \neg p \mapsto 1" size={28} color={PAPER.ink} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Textbook LaTeX missing-var split */}
        {step2Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 246,
              opacity: step2Op,
              transform: `translateY(${(-step2Out * 22).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: PAPER.accent }}>
              <span>第二步 · 缺谁补谁</span>
              <Tex math="P \iff P \lor (x \land \neg x)" size={30} color={PAPER.muted} />
            </div>

            {/* Branch 1: p ∨ q (missing r) */}
            <div style={{ marginTop: 42, opacity: easeOutCubic(prog(frame, 896, 18)) }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                  <Tex math="p \lor q" size={50} color={PAPER.ink} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: PAPER.accent, fontWeight: 600 }}>缺 r</span>
                </div>
                <Tex math="(p\lor q)\lor(r\land\neg r)" size={32} color={PAPER.soft} />
              </div>

              <div
                style={{
                  marginTop: 22,
                  paddingLeft: 28,
                  borderLeft: `3px solid ${PAPER.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 20,
                  opacity: easeOutCubic(prog(frame, 954, 18)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex math="p \lor q \lor \color{#D94429}{r}" size={44} color={PAPER.ink} />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 22, opacity: easeOutCubic(prog(frame, 1054, 14)) }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 32, color: PAPER.muted }}>000</span>
                    <MathTerm kind="M" idx={0} size={46} color={PAPER.accent} />
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex math="p \lor q \lor \color{#D94429}{\neg r}" size={44} color={PAPER.ink} />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 22, opacity: easeOutCubic(prog(frame, 1094, 14)) }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 32, color: PAPER.muted }}>001</span>
                    <MathTerm kind="M" idx={1} size={46} color={PAPER.accent} />
                  </span>
                </div>
              </div>
            </div>

            <div style={{ height: 1, backgroundColor: PAPER.rule, margin: '40px 0', opacity: easeOutCubic(prog(frame, 1225, 16)) }} />

            {/* Branch 2: ¬p ∨ r (missing q) */}
            <div style={{ opacity: easeOutCubic(prog(frame, 1230, 18)) }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                  <Tex math="\neg p \lor r" size={50} color={PAPER.ink} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: PAPER.accent, fontWeight: 600 }}>缺 q</span>
                </div>
                <Tex math="(\neg p\lor r)\lor(q\land\neg q)" size={32} color={PAPER.soft} />
              </div>

              <div
                style={{
                  marginTop: 22,
                  paddingLeft: 28,
                  borderLeft: `3px solid ${PAPER.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 20,
                  opacity: easeOutCubic(prog(frame, 1292, 18)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex math="\neg p \lor \color{#D94429}{q} \lor r" size={44} color={PAPER.ink} />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 22, opacity: easeOutCubic(prog(frame, 1340, 14)) }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 32, color: PAPER.muted }}>100</span>
                    <MathTerm kind="M" idx={4} size={46} color={PAPER.accent} />
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Tex math="\neg p \lor \color{#D94429}{\neg q} \lor r" size={44} color={PAPER.ink} />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 22, opacity: easeOutCubic(prog(frame, 1382, 14)) }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 32, color: PAPER.muted }}>110</span>
                    <MathTerm kind="M" idx={6} size={46} color={PAPER.accent} />
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Complement Bar 0..7 -> LaTeX PCNF & PDNF */}
        {frame >= 1470 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 262,
              opacity: step3In,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 600, color: PAPER.accent }}>
              第三步 · 0–7 取补集，秒写另一半
            </div>

            <div style={{ marginTop: 58 }}>
              <SlotBar8
                surface="paper"
                frame={frame}
                items={slots}
                enterStartF={1482}
                showBits={true}
                labelLeft="主合取已占：{0, 1, 4, 6}"
                labelRight={showRem ? '剩余主析取：{2, 3, 5, 7}' : ''}
              />
            </div>

            <div style={{ marginTop: 74, display: 'flex', flexDirection: 'column', gap: 36 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: 24,
                  borderBottom: `1px solid ${PAPER.rule}`,
                  opacity: easeOutCubic(prog(frame, 1518, 16)),
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>主合取范式</span>
                <Tex math="A \iff M_0 \land M_1 \land M_4 \land M_6" size={46} color={PAPER.ink} />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutCubic(prog(frame, 1624, 18)),
                  transform: `translateY(${asymmetricSlide(frame, 1624, 18, 0, 16).y.toFixed(1)}px)`,
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: PAPER.accent }}>
                  主析取范式
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
                  <Tex math="A \iff m_2 \lor m_3 \lor m_5 \lor m_7" size={48} color={PAPER.accent} />
                  <HandCheck size={42} frame={frame} startF={1666} durF={12} color={PAPER.accent} />
                </span>
              </div>
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
