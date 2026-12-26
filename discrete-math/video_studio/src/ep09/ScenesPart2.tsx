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
  HandCheck,
  HandCross,
  HandOval,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { HasseDiagram, HasseEdgeDef, HasseNodeDef } from './HassePrimitives';
import { Ep09SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — COMPLEMENT & BOOLEAN ALGEBRA (local 0..1090f, Obsidian Lab)
 * ============================================================================ */
export const Scene04Complement: React.FC<Ep09SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.1, x: 0, y: 24, rx: 3.6, ry: -2.0, rz: 0 },
    { f: 110, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 365, scale: 1.02, x: 0, y: -8, rx: 2.2, ry: 0.8, rz: 0 },
    { f: 520, scale: 1.05, x: 0, y: -14, rx: 2.6, ry: -0.8, rz: 0 },
    { f: 815, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0, rz: 0 },
    { f: 1090, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 1: Floor 0 / Ceiling 1 + Complement rule + S_6 pairings (0..802)
  const p1Out = easeInOutCubic(prog(frame, 782, 20));
  const p1Op = 1 - p1Out;

  // Phase 2: Boolean Algebra = Distributive + Complemented + M_3 warning (802..1090)
  const p2In = easeOutQuart(prog(frame, 802, 20));

  const hl23 = frame >= 474 && frame < 626;
  const hl16 = frame >= 626;

  const s6Nodes: HasseNodeDef[] = [
    {
      id: '6',
      x: 190,
      y: 48,
      labelTex: '6',
      tone: hl16 ? 'gold' : 'normal',
      popStartF: hl16 ? 630 : undefined,
      sideNote: '天花板 1',
      sideAlign: 'right',
      sideColor: LAB.gold,
      sideRevealF: 368,
    },
    {
      id: '2',
      x: 72,
      y: 168,
      labelTex: '2',
      tone: hl23 ? 'accent' : frame >= 626 ? 'accent' : 'normal',
      popStartF: frame >= 477 ? 477 : undefined,
    },
    {
      id: '3',
      x: 308,
      y: 168,
      labelTex: '3',
      tone: hl23 ? 'accent' : frame >= 626 ? 'accent' : 'normal',
      popStartF: frame >= 483 ? 483 : undefined,
    },
    {
      id: '1',
      x: 190,
      y: 288,
      labelTex: '1',
      tone: hl16 ? 'gold' : 'normal',
      popStartF: hl16 ? 636 : undefined,
      sideNote: '地板 0',
      sideAlign: 'right',
      sideColor: LAB.gold,
      sideRevealF: 360,
    },
  ];
  const s6Edges: HasseEdgeDef[] = [
    { from: '1', to: '2', tone: hl23 ? 'accent' : 'normal', highlightStartF: 477 },
    { from: '1', to: '3', tone: hl23 ? 'accent' : 'normal', highlightStartF: 477 },
    { from: '2', to: '6', tone: hl23 ? 'accent' : 'normal', highlightStartF: 551 },
    { from: '3', to: '6', tone: hl23 ? 'accent' : 'normal', highlightStartF: 551 },
  ];

  // Compact M_3 in Phase 2
  const miniM3Nodes: HasseNodeDef[] = [
    { id: 'e', x: 110, y: 26, labelTex: 'e' },
    { id: 'b', x: 32, y: 100, labelTex: 'b', tone: 'accent' },
    { id: 'c', x: 110, y: 100, labelTex: 'c', tone: 'gold' },
    { id: 'd', x: 188, y: 100, labelTex: 'd', tone: 'gold' },
    { id: 'a', x: 110, y: 174, labelTex: 'a' },
  ];
  const miniM3Edges: HasseEdgeDef[] = [
    { from: 'a', to: 'b' },
    { from: 'a', to: 'c' },
    { from: 'a', to: 'd' },
    { from: 'b', to: 'e' },
    { from: 'c', to: 'e' },
    { from: 'd', to: 'e' },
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
        {/* Phase 1: Complement definition + S_6 */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 138,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: LAB.ink }}>
              什么叫「补元」？
            </div>

            {/* Two crisp rules: meet floor 0, join ceiling 1 */}
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                gap: 28,
                opacity: easeOutQuart(prog(frame, 188, 18)),
              }}
            >
              <div
                style={{
                  flex: 1,
                  padding: '22px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(243, 239, 231, 0.04)',
                  border: `1px solid ${LAB.ruleStrong}`,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.gold, fontWeight: 600 }}>
                  相交落地板
                </div>
                <div style={{ marginTop: 12 }}>
                  <Tex math="a \land b = 0" size={46} color={LAB.ink} />
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  padding: '22px 26px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(229, 75, 48, 0.08)',
                  border: `1px solid ${LAB.accent}`,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.accent, fontWeight: 600 }}>
                  相并冲天花板
                </div>
                <div style={{ marginTop: 12 }}>
                  <Tex math="a \lor b = 1" size={46} color={LAB.ink} />
                </div>
              </div>
            </div>

            {/* Return to familiar S_6 + complement pairs */}
            {frame >= 350 && (
              <div
                style={{
                  marginTop: 52,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 24,
                  opacity: easeOutQuart(prog(frame, 353, 18)),
                }}
              >
                <div style={{ width: 470 }}>
                  <div style={{ marginBottom: 14 }}>
                    <Tex math="S_6 = \{1, 2, 3, 6\}" size={34} color={LAB.muted} />
                  </div>
                  <HasseDiagram
                    surface="lab"
                    frame={frame}
                    width={460}
                    height={336}
                    nodes={s6Nodes}
                    edges={s6Edges}
                    nodeRadius={32}
                    labelSize={34}
                    enterStartF={353}
                  />
                </div>

                {/* Pairing ledger on right */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 30, paddingTop: 26 }}>
                  {frame >= 474 && (
                    <div
                      style={{
                        paddingBottom: 20,
                        borderBottom: `1px solid ${LAB.ruleStrong}`,
                        opacity: easeOutCubic(prog(frame, 477, 16)),
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Tex math="2 \longleftrightarrow 3" size={42} color={LAB.accent} />
                        <HandCheck size={36} frame={frame} startF={560} durF={10} color={LAB.accent} />
                      </div>
                      <div style={{ marginTop: 10 }}>
                        <Tex math="\gcd=1,\ \operatorname{lcm}=6" size={28} color={LAB.muted} />
                      </div>
                    </div>
                  )}

                  {frame >= 626 && (
                    <div
                      style={{
                        paddingBottom: 20,
                        borderBottom: `1px solid ${LAB.ruleStrong}`,
                        opacity: easeOutCubic(prog(frame, 630, 16)),
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Tex math="1 \longleftrightarrow 6" size={42} color={LAB.gold} />
                        <HandCheck size={36} frame={frame} startF={652} durF={10} color={LAB.gold} />
                      </div>
                      <div style={{ marginTop: 10 }}>
                        <Tex math="\gcd=1,\ \operatorname{lcm}=6" size={28} color={LAB.muted} />
                      </div>
                    </div>
                  )}

                  {frame >= 704 && (
                    <div
                      style={{
                        fontFamily: FONT_SERIF,
                        fontSize: 36,
                        fontWeight: 700,
                        color: LAB.ink,
                        opacity: easeOutQuart(prog(frame, 706, 16)),
                      }}
                    >
                      全员有搭档 → <span style={{ color: LAB.accent }}>有补格 ✓</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Boolean Algebra Formula + M3 Warning */}
        {frame >= 800 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 228,
              opacity: p2In,
              transform: `translateY(${lerp(20, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent, letterSpacing: '0.06em' }}>
              核心结论
            </div>

            <div style={{ marginTop: 22, fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: LAB.ink, lineHeight: 1.24 }}>
              布尔代数 = <span style={{ color: LAB.accent }}>分配格</span> +{' '}
              <span style={{ color: LAB.gold }}>有补格</span>
            </div>
            <div style={{ marginTop: 14 }}>
              <HandUnderline width={760} frame={frame} startF={832} durF={24} color={LAB.accent} strokeWidth={5} />
            </div>

            {/* M_3 warning contrast */}
            {frame >= 924 && (
              <div
                style={{
                  marginTop: 84,
                  paddingTop: 42,
                  borderTop: `1px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 44,
                  opacity: easeOutQuart(prog(frame, 927, 18)),
                }}
              >
                <div style={{ flexShrink: 0 }}>
                  <HasseDiagram
                    surface="lab"
                    frame={frame}
                    width={220}
                    height={200}
                    nodes={miniM3Nodes}
                    edges={miniM3Edges}
                    nodeRadius={22}
                    labelSize={24}
                    enterStartF={927}
                  />
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: LAB.ink }}>
                      钻石格 <Tex math="M_3" size={44} color={LAB.accent} />
                    </span>
                    <HandCross size={42} frame={frame} startF={1012} durF={12} color={LAB.accent} />
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 30, color: LAB.muted, lineHeight: 1.5 }}>
                    <span style={{ color: LAB.gold, fontWeight: 600 }}>有补格 ✓</span>（每个点都有补元），但{' '}
                    <span style={{ color: LAB.accent, fontWeight: 600 }}>不是分配格 ✗</span>
                  </div>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.ink }}>
                    → 不是布尔代数（两条缺一不可）
                  </div>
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
 * SCENE 05 — EXAM S_n: 期末最高频大题 · 秒判整除格 <S_n, |> (local 0..1920f, Paper)
 * ============================================================================ */
export const Scene05ExamSn: React.FC<Ep09SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 20, rx: 2.8, ry: -1.4, rz: 0 },
    { f: 220, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: 0.6, rz: 0 },
    { f: 590, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: -0.8, rz: 0 },
    { f: 930, scale: 1.05, x: 0, y: -12, rx: 2.8, ry: 1.0, rz: 0 },
    { f: 1390, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 1780, scale: 1.03, x: 0, y: -10, rx: 2.2, ry: 0, rz: 0 },
    { f: 1920, scale: 1.03, x: 0, y: -10, rx: 2.2, ry: 0, rz: 0 },
  ];

  // Phase 0: Title stamp (0..215)
  const p0Out = easeInOutCubic(prog(frame, 196, 20));
  const p0Op = easeOutQuart(prog(frame, 6, 16)) * (1 - p0Out);

  // Phase 1: Gate 1 — Count = 2^k, S_12 fails (218..580)
  const p1In = easeOutQuart(prog(frame, 218, 18));
  const p1Out = easeInOutCubic(prog(frame, 562, 20));
  const p1Op = p1In * (1 - p1Out);

  // Phase 2: Gate 2 — Prime Factorization, S_24 trap (584..1380)
  const p2In = easeOutQuart(prog(frame, 584, 18));
  const p2Out = easeInOutCubic(prog(frame, 1362, 20));
  const p2Op = p2In * (1 - p2Out);

  // Phase 3: Positive Example S_30 (1384..1920)
  const p3In = easeOutQuart(prog(frame, 1384, 18));

  const s12Divs = [1, 2, 3, 4, 6, 12];
  const s24Divs = [1, 2, 3, 4, 6, 8, 12, 24];
  const s30Pairs = [
    { a: 1, b: 30, enterF: 1644 },
    { a: 2, b: 15, enterF: 1678 },
    { a: 3, b: 10, enterF: 1712 },
    { a: 5, b: 6, enterF: 1746 },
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
        {/* Phase 0: Exam Hero Title */}
        {p0Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 390,
              opacity: p0Op,
              transform: `translateY(${(p0Out * -26).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.08em' }}>
              期末最高频大题
            </div>
            <div style={{ marginTop: 16, fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink, lineHeight: 1.2 }}>
              秒判整除格 <Tex math="\langle S_n,\, \mid \rangle" size={64} color={PAPER.accent} />
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: PAPER.ink }}>
              是不是布尔代数？
            </div>
            <div style={{ marginTop: 14 }}>
              <HandUnderline width={520} frame={frame} startF={36} durF={24} />
            </div>
            <div style={{ marginTop: 26, fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>
              <Tex math="S_n" size={30} color={PAPER.ink} /> = <Tex math="n" size={30} color={PAPER.ink} /> 的全部正因子 · 两道防坑关卡
            </div>
          </div>
        )}

        {/* Phase 1: Gate 1 — Count = 2^k, S_12 */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 168,
              opacity: p1Op,
              transform: `translateY(${lerp(18, 0, p1In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
              第 1 关 · 数个数
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: PAPER.ink }}>
              元素个数必须是 <Tex math="2^k" size={58} color={PAPER.accent} />
            </div>
            <div style={{ marginTop: 18 }}>
              <Tex math="|S_n| \in \{2,\ 4,\ 8,\ 16,\ \dots\}" size={38} color={PAPER.muted} />
            </div>

            {frame >= 442 && (
              <div
                style={{
                  marginTop: 72,
                  paddingTop: 42,
                  borderTop: `1px solid ${PAPER.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 445, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <Tex math="\langle S_{12},\, \mid \rangle" size={48} color={PAPER.ink} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>
                    12 的全部正因数
                  </span>
                </div>

                {/* 6 crisp factor tiles */}
                <div
                  style={{
                    marginTop: 34,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
                    gap: 14,
                  }}
                >
                  {s12Divs.map((d, idx) => {
                    const pop = anticipatePop(frame, 452 + idx * 4, 12, {
                      dipScale: 0.94,
                      overshootScale: 1.07,
                    });
                    return (
                      <div
                        key={d}
                        style={{
                          height: 102,
                          borderRadius: 10,
                          border: `1.5px solid ${PAPER.ruleStrong}`,
                          backgroundColor: PAPER.card,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transform: `scale(${pop.scale.toFixed(4)})`,
                          opacity: pop.opacity,
                        }}
                      >
                        <Tex math={String(d)} size={46} color={PAPER.ink} />
                      </div>
                    );
                  })}
                </div>

                {frame >= 500 && (
                  <div
                    style={{
                      marginTop: 54,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 20,
                      opacity: easeOutQuart(prog(frame, 504, 14)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                      共 <span style={{ color: PAPER.accent }}>6</span> 个
                    </span>
                    <Tex math="\neq 2^k \implies" size={44} color={PAPER.accent} />
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.accent }}>
                      不是
                    </span>
                    <HandCross size={52} frame={frame} startF={538} durF={12} color={PAPER.accent} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Gate 2 — Prime Factorization, S_24 Head Trap */}
        {p2Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 142,
              opacity: p2Op,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                第 2 关 · 头号扣分坑
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: PAPER.muted }}>
                看有没有重复质因子
              </span>
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: PAPER.ink }}>
              拆质因数 · 验 <Tex math="\langle S_{24},\, \mid \rangle" size={52} color={PAPER.accent} />
            </div>

            {/* S_24 8 divisors strip */}
            {frame >= 730 && (
              <div style={{ marginTop: 28, opacity: easeOutCubic(prog(frame, 733, 16)) }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>
                    24 的正因数共 <Tex math="8 = 2^3" size={28} color={PAPER.ink} /> 个（第 1 关过了 ✓）
                  </span>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                    别急着写「是」！
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0, 1fr))', gap: 10 }}>
                  {s24Divs.map((d) => {
                    const isTwo = d === 2 && frame >= 1050;
                    const isCoprime = (d === 1 || d === 3) && frame >= 1104;
                    return (
                      <div
                        key={d}
                        style={{
                          height: 76,
                          borderRadius: 8,
                          border: isTwo
                            ? `2.5px solid ${PAPER.accent}`
                            : isCoprime
                            ? `2px solid ${PAPER.ink}`
                            : `1px solid ${PAPER.ruleStrong}`,
                          backgroundColor: isTwo
                            ? 'rgba(217, 68, 41, 0.14)'
                            : isCoprime
                            ? 'rgba(23, 23, 23, 0.08)'
                            : PAPER.card,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Tex math={String(d)} size={34} color={isTwo ? PAPER.accent : PAPER.ink} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Prime factorization 24 = 2^3 * 3 with HandOval around 2^3 */}
            {frame >= 920 && (
              <div
                style={{
                  marginTop: 46,
                  paddingBottom: 32,
                  borderBottom: `1px solid ${PAPER.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 923, 18)),
                }}
              >
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <Tex math="24 = 2 \times 2 \times 2 \times 3 =" size={44} color={PAPER.ink} />
                  <div style={{ position: 'relative', padding: '6px 14px' }}>
                    <Tex math="2^3" size={54} color={PAPER.accent} />
                    <HandOval
                      width={106}
                      height={84}
                      frame={frame}
                      startF={962}
                      durF={16}
                      color={PAPER.accent}
                      strokeWidth={4.4}
                      style={{ position: 'absolute', left: -8, top: -6 }}
                    />
                  </div>
                  <Tex math="\times\, 3" size={44} color={PAPER.ink} />
                </div>
                <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                  质因子 2 重复！
                </span>
              </div>
            )}

            {/* Step-by-step proof that x = 2 has no complement */}
            {frame >= 1050 && (
              <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutCubic(prog(frame, 1053, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: PAPER.muted }}>
                    给元素 <Tex math="2" size={30} color={PAPER.accent} /> 找补元（地板 1）
                  </span>
                  <Tex math="\gcd(2, y) = 1 \implies y \in \{1,\, 3\}" size={36} color={PAPER.ink} />
                </div>

                {frame >= 1178 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 1181, 16)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: PAPER.muted }}>
                      检验能否冲到天花板 24
                    </span>
                    <Tex math="\operatorname{lcm}(2,1)=2,\ \ \operatorname{lcm}(2,3)=6 \neq 24" size={34} color={PAPER.accent} />
                  </div>
                )}

                {frame >= 1278 && (
                  <div
                    style={{
                      marginTop: 12,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 18,
                      opacity: easeOutQuart(prog(frame, 1282, 16)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.accent }}>
                      元素 2 无补元 → 不是布尔代数
                    </span>
                    <HandCross size={48} frame={frame} startF={1345} durF={12} color={PAPER.accent} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Phase 3: Positive Example S_30 */}
        {frame >= 1380 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 152,
              opacity: p3In,
              transform: `translateY(${lerp(20, 0, p3In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
              正例秒杀 · 无重复质因子
            </div>

            <div
              style={{
                marginTop: 22,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 28,
                borderBottom: `1px solid ${PAPER.ruleStrong}`,
              }}
            >
              <div style={{ position: 'relative' }}>
                <HighlightSweep frame={frame} startF={1494} durF={18} style={{ left: -8, right: -8, bottom: 2, height: 28, zIndex: 0 }} />
                <span style={{ position: 'relative', zIndex: 1 }}>
                  <Tex math="30 = 2 \times 3 \times 5" size={58} color={PAPER.ink} />
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.accent }}>
                  无重复质因子
                </span>
                <HandCheck size={38} frame={frame} startF={1502} durF={12} color={PAPER.accent} />
              </div>
            </div>

            {/* Complement formula bar */}
            {frame >= 1544 && (
              <div
                style={{
                  marginTop: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutCubic(prog(frame, 1548, 16)),
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 600, color: PAPER.muted }}>
                  每个元素 <Tex math="x" size={32} color={PAPER.ink} /> 的补元直接算：
                </span>
                <Tex math="\bar{x} = \dfrac{30}{x}" size={46} color={PAPER.accent} />
              </div>
            )}

            {/* 4 complement pair rows */}
            {frame >= 1640 && (
              <div
                style={{
                  marginTop: 40,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: 24,
                }}
              >
                {s30Pairs.map((pair) => {
                  const t = easeOutQuart(prog(frame, pair.enterF, 14));
                  return (
                    <div
                      key={pair.a}
                      style={{
                        padding: '22px 28px',
                        borderRadius: 12,
                        backgroundColor: PAPER.card,
                        border: `1.5px solid ${PAPER.ruleStrong}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: t,
                        transform: `translateY(${lerp(16, 0, t).toFixed(1)}px)`,
                      }}
                    >
                      <Tex math={`${pair.a} \\longleftrightarrow ${pair.b}`} size={42} color={PAPER.ink} />
                      <HandCheck size={34} frame={frame} startF={pair.enterF + 8} durF={10} color={PAPER.accent} />
                    </div>
                  );
                })}
              </div>
            )}

            {/* Final Verdict */}
            {frame >= 1780 && (
              <div
                style={{
                  marginTop: 58,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 18,
                  opacity: easeOutQuart(prog(frame, 1784, 16)),
                }}
              >
                <Tex math="\langle S_{30},\, \mid \rangle" size={50} color={PAPER.ink} />
                <span style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.accent }}>
                  全员配齐 · 是布尔代数
                </span>
                <HandCheck size={54} frame={frame} startF={1806} durF={14} color={PAPER.accent} />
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
 * SCENE 06 — RECAP: 考场三步照抄清单 (local 0..640f, Warm Paper)
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep09SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 20, rx: 2.8, ry: -1.4, rz: 0 },
    { f: 280, scale: 1.01, x: 0, y: -8, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 640, scale: 1.01, x: 0, y: -8, rx: 1.8, ry: 0, rz: 0 },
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
      title: '判格',
      tex: 'a \\lor b,\\ a \\land b',
      desc: '任意两点有没有唯一最近汇合点（并）与最近分叉点（交）',
      enterF: 68,
    },
    {
      num: '02',
      title: '判分配格',
      tex: 'M_3,\\ N_5',
      desc: (
        <>
          少于 5 点或排成链直接是；否则看图里藏没藏钻石 <Tex math="M_3" size={28} color={PAPER.ink} /> 或五角{' '}
          <Tex math="N_5" size={28} color={PAPER.ink} />
        </>
      ),
      enterF: 230,
    },
    {
      num: '03',
      title: '判整除格',
      tex: '\\bar{x} = n / x',
      desc: '拆质因数：无重复质因子就是；有重复就用该重复质数证它无补元',
      enterF: 394,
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
            top: 185,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink }}>
            考场三步清单
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={390} frame={frame} startF={16} durF={20} />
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
                      <Tex math={st.tex} size={30} color={PAPER.accent} />
                    </div>
                    <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, lineHeight: 1.5 }}>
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
 * local 0..540f, FREEZE_LOCAL = 486 (last sub ends at 477 -> 54 frozen frames)
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep09SceneProps> = ({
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
          一个只有 <Tex math="4" size={32} color={PAPER.accent} /> 个元素的格，一定是分配格吗？为什么？
        </>
      ),
      enterF: 88,
    },
    {
      idx: '02',
      tag: '拆质因数秒判',
      body: (
        <>
          正因子整除格 <Tex math="\langle S_{15},\, \mid \rangle" size={34} color={PAPER.ink} /> 和{' '}
          <Tex math="\langle S_{18},\, \mid \rangle" size={34} color={PAPER.ink} /> 哪个是布尔代数？请说明理由，并写出是的那个里元素{' '}
          <Tex math="3" size={32} color={PAPER.accent} /> 的补元。
        </>
      ),
      enterF: 162,
    },
    {
      idx: '03',
      tag: '防坑挑战',
      body: (
        <>
          <Tex math="\langle S_8,\, \mid \rangle" size={34} color={PAPER.ink} />（
          <Tex math="S_8 = \{1, 2, 4, 8\}" size={32} color={PAPER.muted} />）刚好有{' '}
          <Tex math="4 = 2^2" size={32} color={PAPER.accent} /> 个元素，它是布尔代数吗？请具体验证元素{' '}
          <Tex math="2" size={32} color={PAPER.accent} /> 为什么没有补元。
        </>
      ),
      enterF: 238,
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

          {f >= 336 && (
            <div
              style={{
                marginTop: 42,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 338, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                格与布尔代数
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
