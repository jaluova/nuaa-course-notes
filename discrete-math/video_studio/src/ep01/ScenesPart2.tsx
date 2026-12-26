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
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
} from '../vibe/Primitives';
import { MathTerm, SlotBar8, SlotBar8Item, Tex } from './MathPrimitives';
import { Ep01SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — PITFALL: 反方向顺求主析取 + 幂等律去重 & 升序排列
 * ============================================================================ */
export const Scene04Pitfall: React.FC<Ep01SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 20, rx: 3.0, ry: -1.6, rz: 0 },
    { f: 145, scale: 1.02, x: 0, y: 10, rx: 2.4, ry: 0, rz: 0 },
    { f: 330, scale: 1.06, x: 0, y: 0, rx: 3.0, ry: 1.6, rz: 0.15 },
    { f: 570, scale: 1.02, x: 0, y: -10, rx: 2.2, ry: -0.8, rz: 0 },
    { f: 870, scale: 1.06, x: -4, y: -28, rx: 3.2, ry: 2.0, rz: 0.15 },
    { f: 1025, scale: 1.03, x: 0, y: -20, rx: 2.4, ry: 0, rz: 0 },
    { f: 1110, scale: 1.01, x: 0, y: -18, rx: 1.8, ry: -0.8, rz: 0 },
    { f: 1264, scale: 1.05, x: 0, y: 14, rx: 2.8, ry: 0, rz: 0 },
    { f: 1300, scale: 1.36, x: 0, y: 48, rx: 5.2, ry: -2.0, rz: 0, ease: 'cushioned' },
  ];

  const pAIn = easeOutQuart(prog(frame, 144, 18));
  const pAOut = easeInOutCubic(prog(frame, 550, 20));
  const pAOp = pAIn * (1 - pAOut);

  const pBIn = easeOutQuart(prog(frame, 566, 20));
  const pBOut = easeInOutCubic(prog(frame, 1088, 20));
  const pBOp = pBIn * (1 - pBOut);

  const pCIn = easeOutQuart(prog(frame, 1104, 18));

  const introExit = easeInOutCubic(prog(frame, 132, 18));
  const simp1T = easeOutCubic(prog(frame, 260, 20));
  const simp2T = easeOutCubic(prog(frame, 330, 20));

  const mintermSet = new Set([1, 3, 5, 6, 7]);
  const showComp = frame >= 1166;
  const slots: SlotBar8Item[] = Array.from({ length: 8 }, (_, idx) => {
    const isM = !mintermSet.has(idx);
    return {
      idx,
      state: isM ? (showComp ? 'vermilion' : 'neutral') : 'taken',
      popStartF: isM && showComp ? 1168 + idx * 4 : undefined,
      tagTex: isM && showComp ? `M_{${idx}}` : !isM ? `m_{${idx}}` : undefined,
    };
  });

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-right"
        exitStyle="zoom-dive"
        paperTextureSrc={PAPER_TEXTURE}
      >
        {introExit < 0.99 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 465,
              opacity: easeOutQuart(prog(frame, 8, 16)) * (1 - introExit),
              transform: `translateY(${(introExit * -28).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
              高频扣分坑
            </div>
            <div style={{ marginTop: 14, fontFamily: FONT_SERIF, fontSize: 68, fontWeight: 700, color: PAPER.ink, lineHeight: 1.16 }}>
              忘去重、没升序
            </div>
            <div style={{ marginTop: 12 }}>
              <HandUnderline width={420} frame={frame} startF={56} durF={22} />
            </div>
          </div>
        )}

        {frame >= 144 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 138,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: easeOutQuart(prog(frame, 144, 16)),
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.muted }}>例 2</span>
              <Tex math="B = (p \to \neg q) \to r" size={38} color={PAPER.ink} />
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.soft }}>顺求主析取</div>
          </div>
        )}

        {/* PHASE A: LaTeX equivalence chain */}
        {pAOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 288,
              opacity: pAOp,
              transform: `translateY(${(-pAOut * 22).toFixed(1)}px)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div style={{ opacity: lerp(1, 0.34, simp1T) }}>
              <Tex math="(p \to \neg q) \to r" size={62} color={PAPER.ink} />
            </div>

            <div style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted, opacity: simp1T }}>
              <Tex math="\iff" size={28} color={PAPER.muted} />
              <span>消蕴含</span>
            </div>

            <div style={{ marginTop: 22, opacity: simp1T * lerp(1, 0.34, simp2T) }}>
              <Tex math="\neg(\neg p \lor \neg q) \lor r" size={58} color={PAPER.ink} />
            </div>

            <div style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.accent, fontWeight: 600, opacity: simp2T }}>
              <Tex math="\iff" size={28} color={PAPER.accent} />
              <span>德摩根律</span>
            </div>

            <div
              style={{
                position: 'relative',
                display: 'inline-block',
                marginTop: 22,
                opacity: simp2T,
              }}
            >
              <HighlightSweep frame={frame} startF={428} durF={18} style={{ left: -10, right: -10, bottom: 4, height: 28, zIndex: 0 }} />
              <span style={{ position: 'relative', zIndex: 1 }}>
                <Tex math="(p \land q) \lor r" size={72} color={PAPER.ink} />
              </span>
            </div>

            {frame >= 425 && (
              <div
                style={{
                  marginTop: 58,
                  fontFamily: FONT_SERIF,
                  fontSize: 42,
                  fontWeight: 700,
                  color: PAPER.ink,
                  opacity: easeOutCubic(prog(frame, 425, 18)),
                }}
              >
                析取套合取 → <span style={{ color: PAPER.accent }}>顺手先求主析取</span>
              </div>
            )}
          </div>
        )}

        {/* PHASE B: Split + Duplicate m_7 strikeout + Ascending sort */}
        {pBOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 248,
              opacity: pBOp,
              transform: `translateY(${(-pBOut * 20).toFixed(1)}px)`,
            }}
          >
            {/* Branch 1: p ∧ q */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 30,
                borderBottom: `1px solid ${PAPER.rule}`,
                opacity: easeOutCubic(prog(frame, 570, 18)),
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                  <Tex math="p \land q" size={48} color={PAPER.ink} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>缺 r</span>
                </div>
                <div style={{ marginTop: 10 }}>
                  <Tex math="(p\land q)\land(r\lor\neg r)\;\Rightarrow\;110,\,111" size={24} color={PAPER.soft} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
                <MathTerm kind="m" idx={6} size={50} color={PAPER.ink} />
                <div style={{ position: 'relative', padding: '6px 14px' }}>
                  <MathTerm kind="m" idx={7} size={50} color={frame >= 870 ? PAPER.accent : PAPER.ink} />
                  {frame >= 874 && (
                    <HandOval
                      width={102}
                      height={76}
                      frame={frame}
                      startF={874}
                      durF={16}
                      color={PAPER.accent}
                      strokeWidth={4.2}
                      style={{ position: 'absolute', left: -8, top: -6 }}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Branch 2: r */}
            <div
              style={{
                marginTop: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(frame, 700, 18)),
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                  <Tex math="r" size={48} color={PAPER.ink} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>缺 p, q</span>
                </div>
                <div style={{ marginTop: 10 }}>
                  <Tex math="001,\,011,\,101,\,111" size={24} color={PAPER.soft} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <MathTerm kind="m" idx={1} size={48} color={PAPER.ink} />
                <MathTerm kind="m" idx={3} size={48} color={PAPER.ink} />
                <MathTerm kind="m" idx={5} size={48} color={PAPER.ink} />
                <div style={{ position: 'relative', padding: '6px 14px' }}>
                  <MathTerm
                    kind="m"
                    idx={7}
                    size={48}
                    color={frame >= 870 ? PAPER.accent : PAPER.ink}
                    style={{ opacity: frame >= 966 ? 0.35 : 1 }}
                  />
                  {frame >= 888 && (
                    <HandOval
                      width={100}
                      height={74}
                      frame={frame}
                      startF={888}
                      durF={16}
                      color={PAPER.accent}
                      strokeWidth={4.2}
                      style={{ position: 'absolute', left: -8, top: -6 }}
                    />
                  )}
                  {frame >= 958 && (
                    <HandCross
                      size={66}
                      frame={frame}
                      startF={958}
                      durF={12}
                      color={PAPER.accent}
                      strokeWidth={5.2}
                      style={{ position: 'absolute', left: 6, top: -2 }}
                    />
                  )}
                </div>
              </div>
            </div>

            {frame >= 872 && (
              <div style={{ marginTop: 58, opacity: easeOutCubic(prog(frame, 872, 16)) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                  {frame < 1020 ? (
                    <>
                      <span>幂等律去重：</span>
                      <Tex math="m_7 \lor m_7 \iff m_7" size={34} color={PAPER.accent} />
                    </>
                  ) : (
                    <span>去重 + 按下标升序写清：</span>
                  )}
                </div>

                {frame >= 1020 && (
                  <div
                    style={{
                      marginTop: 26,
                      padding: '28px 34px',
                      backgroundColor: PAPER.card,
                      border: `1.5px solid ${PAPER.accent}`,
                      borderRadius: 12,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutQuart(prog(frame, 1020, 16)),
                      transform: `translateY(${asymmetricSlide(frame, 1020, 16, 0, 14).y.toFixed(1)}px)`,
                    }}
                  >
                    <Tex math="B \iff m_1 \lor m_3 \lor m_5 \lor m_6 \lor m_7" size={44} color={PAPER.ink} />
                    <HandCheck size={42} frame={frame} startF={1038} durF={12} color={PAPER.accent} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* PHASE C: Complement -> M_0 ∧ M_2 ∧ M_4 */}
        {frame >= 1102 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 266,
              opacity: pCIn,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 600, color: PAPER.accent }}>
              0–7 取补集 → 主合取与全部成假赋值
            </div>

            <div style={{ marginTop: 58 }}>
              <SlotBar8
                surface="paper"
                frame={frame}
                items={slots}
                enterStartF={1108}
                showBits={true}
                labelLeft="主析取已占：{1, 3, 5, 6, 7}"
                labelRight={showComp ? '剩余成假：{0, 2, 4}' : ''}
              />
            </div>

            {frame >= 1166 && (
              <div style={{ marginTop: 72, display: 'flex', flexDirection: 'column', gap: 28, opacity: easeOutCubic(prog(frame, 1166, 16)) }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>主合取范式</span>
                  <Tex math="B \iff M_0 \land M_2 \land M_4" size={50} color={PAPER.accent} />
                </div>
                <div style={{ height: 1, backgroundColor: PAPER.rule }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: easeOutCubic(prog(frame, 1222, 16)) }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>全部成假赋值</span>
                  <Tex math="000,\quad 010,\quad 100" size={42} color={PAPER.ink} />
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
 * SCENE 05 — APPLICATION: 题型二 · 文字情境选人题（全 LaTeX + 8 坑位消除）
 * ============================================================================ */
export const Scene05App: React.FC<Ep01SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.08, x: 0, y: 24, rx: 3.6, ry: -2.0, rz: 0 },
    { f: 135, scale: 1.02, x: 0, y: 10, rx: 2.4, ry: 0, rz: 0 },
    { f: 310, scale: 1.05, x: 0, y: -8, rx: 3.0, ry: 1.6, rz: 0 },
    { f: 625, scale: 1.05, x: 0, y: -12, rx: 3.0, ry: -1.6, rz: 0 },
    { f: 740, scale: 1.01, x: 0, y: 6, rx: 2.2, ry: 0, rz: 0 },
    { f: 912, scale: 1.05, x: 0, y: -22, rx: 3.0, ry: 1.4, rz: 0 },
    { f: 1100, scale: 1.02, x: 0, y: -28, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 1420, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const introExit = easeInOutCubic(prog(frame, 122, 18));
  const pAIn = easeOutQuart(prog(frame, 135, 18));
  const pAOut = easeInOutCubic(prog(frame, 720, 20));
  const pAOp = pAIn * (1 - pAOut);
  const pBIn = easeOutQuart(prog(frame, 734, 20));

  const showCNF = frame >= 624;
  const r1Done = frame >= 912;
  const r2Done = frame >= 980;
  const r3Done = frame >= 1036;
  const survivorsLit = frame >= 1089;

  const crossTiming: Record<number, number> = { 4: 912, 5: 922, 3: 980, 7: 990, 0: 1036 };
  const survivorSet = new Set([1, 2, 6]);

  const slots: SlotBar8Item[] = Array.from({ length: 8 }, (_, idx) => {
    const cf = crossTiming[idx];
    if (cf !== undefined && frame >= cf) {
      return { idx, state: 'crossed', crossStartF: cf };
    }
    if (survivorsLit && survivorSet.has(idx)) {
      return {
        idx,
        state: 'vermilion',
        popStartF: 1090 + (idx === 1 ? 0 : idx === 2 ? 6 : 12),
        tagTex: `m_{${idx}}`,
      };
    }
    return { idx, state: 'neutral' };
  });

  const rules = [
    { num: '①', text: '若甲去，则乙也去', impTex: 'p \\to q', cnfTex: '\\neg p \\lor q', elim: '划掉 M₄, M₅', enterF: 308, activeF: 910, done: r1Done },
    { num: '②', text: '若丙去，则乙不去', impTex: 'r \\to \\neg q', cnfTex: '\\neg q \\lor \\neg r', elim: '划掉 M₃, M₇', enterF: 444, activeF: 978, done: r2Done },
    { num: '③', text: '若乙不去，则甲或丙去', impTex: '\\neg q \\to (p \\lor r)', cnfTex: 'p \\lor q \\lor r', elim: '划掉 M₀', enterF: 520, activeF: 1034, done: r3Done },
  ];

  const plans = [
    { bits: '001', m: 1, termTex: '\\neg p\\land\\neg q\\land r', desc: '只派丙', enterF: 1170 },
    { bits: '010', m: 2, termTex: '\\neg p\\land q\\land\\neg r', desc: '只派乙', enterF: 1226 },
    { bits: '110', m: 6, termTex: 'p\\land q\\land\\neg r', desc: '派甲和乙', enterF: 1284 },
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
        {introExit < 0.99 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 465,
              opacity: easeOutQuart(prog(frame, 8, 16)) * (1 - introExit),
              transform: `translateY(${(introExit * -28).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: LAB.accent, letterSpacing: '0.08em' }}>
              题型 02
            </div>
            <div style={{ marginTop: 14, fontFamily: FONT_SERIF, fontSize: 72, fontWeight: 700, color: LAB.ink }}>
              文字情境选人题
            </div>
            <div style={{ marginTop: 12 }}>
              <HandUnderline width={420} frame={frame} startF={36} durF={20} color={LAB.accent} />
            </div>
          </div>
        )}

        {frame >= 135 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 136,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: easeOutQuart(prog(frame, 135, 16)),
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.ink }}>
              <span>甲</span><Tex math="(p)" size={32} color={LAB.muted} />
              <span>· 乙</span><Tex math="(q)" size={32} color={LAB.muted} />
              <span>· 丙</span><Tex math="(r)" size={32} color={LAB.muted} />
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.gold, fontWeight: 600 }}>
              选派 1–2 人出差
            </div>
          </div>
        )}

        {/* PHASE A: Translate 3 constraints to LaTeX CNF */}
        {pAOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 256,
              opacity: pAOp,
              transform: `translateY(${(-pAOut * 20).toFixed(1)}px)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 44,
            }}
          >
            {rules.map((r) => {
              const rT = easeOutCubic(prog(frame, r.enterF, 18));
              const cnfT = easeOutCubic(prog(frame, 624, 18));
              return (
                <div
                  key={r.num}
                  style={{
                    paddingBottom: 30,
                    borderBottom: `1px solid ${LAB.rule}`,
                    opacity: rT,
                    transform: `translateY(${lerp(18, 0, rT).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONT_SANS, fontSize: 30, color: LAB.muted }}>
                    <span style={{ color: LAB.accent, fontWeight: 700, marginRight: 12 }}>{r.num}</span>
                    {r.text}
                  </div>
                  <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 24 }}>
                    <Tex math={r.impTex} size={46} color={showCNF ? LAB.soft : LAB.ink} />
                    {showCNF && (
                      <>
                        <span style={{ opacity: cnfT }}>
                          <Tex math="\iff" size={34} color={LAB.accent} />
                        </span>
                        <span style={{ opacity: cnfT }}>
                          <Tex math={r.cnfTex} size={48} color={LAB.accent} />
                        </span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* PHASE B: Live 8-slot elimination -> 3 human plans with full LaTeX minterms */}
        {frame >= 732 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 238,
              opacity: pBIn,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              {rules.map((r) => {
                const isActive = frame >= r.activeF && !survivorsLit;
                return (
                  <div
                    key={r.num}
                    style={{
                      flex: 1,
                      paddingTop: 14,
                      borderTop: `2.5px solid ${r.done ? LAB.accent : LAB.ruleStrong}`,
                      opacity: r.done || isActive ? 1 : 0.45,
                    }}
                  >
                    <Tex math={r.cnfTex} size={34} color={LAB.ink} />
                    <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 22, color: r.done ? LAB.accent : LAB.muted }}>
                      {r.done ? r.elim : '待筛查'}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 64 }}>
              <SlotBar8
                surface="lab"
                frame={frame}
                items={slots}
                enterStartF={744}
                showBits={true}
                labelLeft="全部 8 种派法 (p, q, r)"
                labelRight={
                  survivorsLit ? (
                    <Tex math="A \iff m_1 \lor m_2 \lor m_6" size={28} color={LAB.accent} />
                  ) : (
                    '逐条划掉违规项'
                  )
                }
              />
            </div>

            {frame >= 1164 && (
              <div style={{ marginTop: 68, display: 'flex', flexDirection: 'column', gap: 24 }}>
                {plans.map((pl) => {
                  const pT = easeOutQuart(prog(frame, pl.enterF, 16));
                  return (
                    <div
                      key={pl.bits}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingBottom: 18,
                        borderBottom: `1px solid ${LAB.rule}`,
                        opacity: pT,
                        transform: `translateX(${lerp(-20, 0, pT).toFixed(1)}px)`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                        <span style={{ fontFamily: FONT_MONO, fontSize: 34, fontWeight: 700, color: LAB.accent }}>
                          {pl.bits}
                        </span>
                        <MathTerm kind="m" idx={pl.m} size={36} color={LAB.ink} />
                        <Tex math={`(${pl.termTex})`} size={26} color={LAB.muted} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: LAB.ink }}>
                          {pl.desc}
                        </span>
                        <HandCheck size={34} frame={frame} startF={pl.enterF + 8} durF={10} color={LAB.accent} />
                      </div>
                    </div>
                  );
                })}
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
 * SCENE 06 — RECAP: 考场锁死这 3 步（附核心 LaTeX 公式锚点）
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep01SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 20, rx: 2.8, ry: -1.4, rz: 0 },
    { f: 210, scale: 1.01, x: 0, y: -10, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 430, scale: 1.01, x: 0, y: -10, rx: 1.8, ry: 0, rz: 0 },
  ];

  const steps = [
    {
      num: '01',
      title: '先消蕴含',
      tex: 'P \\to Q \\iff \\neg P \\lor Q',
      desc: '看清「合取套析取」还是「析取套合取」，哪个顺手先求哪个',
      enterF: 100,
    },
    {
      num: '02',
      title: '缺谁补谁',
      tex: 'm_i \\lor m_i \\iff m_i',
      desc: '极小项否定记 0，极大项否定记 1，务必去重并升序排列',
      enterF: 204,
    },
    {
      num: '03',
      title: '0–7 取补集',
      tex: '\\{i\\} = \\{0,\\dots,7\\} \\setminus \\{j\\}',
      desc: '用剩下的下标直接写出另一套主范式，零失误收官',
      enterF: 304,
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
            top: 185,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink }}>
            考场三步清单
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={390} frame={frame} startF={18} durF={22} />
          </div>

          <div style={{ marginTop: 68, display: 'flex', flexDirection: 'column', gap: 48 }}>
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
                    <div style={{ marginTop: 12, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, lineHeight: 1.48 }}>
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
 * SCENE 07 — QUIZ HOLD: 结尾阶梯 3 题（全 KaTeX 行内公式 + 安全区 54 帧锁定）
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep01SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 536;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 18, rx: 2.4, ry: -1.2, rz: 0 },
    { f: 120, scale: 1.0, x: 0, y: 0, rx: 1.0, ry: 0, rz: 0 },
    { f: 360, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒心算',
      body: (
        <>
          已知二元公式的主析取范式为{' '}
          <Tex math="m_0 \lor m_3" size={34} color={PAPER.accent} />
          ，变元序 <Tex math="(p, q)" size={32} color={PAPER.ink} />，求其主合取范式与成假赋值。
        </>
      ),
      enterF: 114,
    },
    {
      idx: '02',
      tag: '期末计算',
      body: (
        <>
          求公式{' '}
          <Tex math="(p \to q) \land (q \to r)" size={34} color={PAPER.ink} />{' '}
          的主合取与主析取范式，变元序 <Tex math="(p, q, r)" size={32} color={PAPER.ink} />。
        </>
      ),
      enterF: 180,
    },
    {
      idx: '03',
      tag: '情境应用',
      body: (
        <>
          甲 <Tex math="(p)" size={30} color={PAPER.muted} />、乙 <Tex math="(q)" size={30} color={PAPER.muted} />、丙{' '}
          <Tex math="(r)" size={30} color={PAPER.muted} /> 派人值班：① 甲乙至少去一人；② 若甲去则丙不去；③ 若乙不去则丙去。求全部可行方案。
        </>
      ),
      enterF: 256,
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
        breathIntensity={f >= 350 ? 0 : 0.7}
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
            <HandUnderline width={470} frame={f} startF={24} durF={22} />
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

          {f >= 352 && (
            <div
              style={{
                marginTop: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 352, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                主析取 · 主合取范式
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
