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
  HandStrike,
  HandUnderline,
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { HasseDiagram, HasseEdgeDef, HasseNodeDef } from './HassePrimitives';

export interface Ep09SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK: 破除术语恐惧，只做 3 个极简动作 (0..490f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep09SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.06, x: 6, y: 32, rx: 3.6, ry: -2.2, rz: -0.2 },
    { f: 120, scale: 1.02, x: 0, y: 10, rx: 2.6, ry: -0.8, rz: 0 },
    { f: 245, scale: 1.05, x: 0, y: -12, rx: 3.0, ry: 1.4, rz: 0.15 },
    { f: 320, scale: 1.01, x: 0, y: -16, rx: 2.0, ry: -0.8, rz: 0 },
    { f: 450, scale: 1.04, x: 0, y: -12, rx: 2.4, ry: 0, rz: 0 },
    { f: 490, scale: 1.32, x: 0, y: 24, rx: 4.8, ry: -1.8, rz: 0, ease: 'cushioned' },
  ];

  const titleIn = easeOutQuart(prog(frame, 0, 18));
  const phaseAOut = easeInOutCubic(prog(frame, 294, 24));
  const phaseAOp = 1 - phaseAOut;
  const phaseBIn = easeOutQuart(prog(frame, 314, 22));

  const scaryTerms = [
    { label: '偏序格', sub: 'L = \\langle S, \\preceq \\rangle', enterF: 118, strikeF: 240 },
    { label: '最小上界 / 最大下界', sub: '\\operatorname{lub}(a,b),\\ \\operatorname{glb}(a,b)', enterF: 152, strikeF: 250 },
    { label: '有补分配格', sub: '\\langle L,\\, \\land,\\, \\lor \\rangle', enterF: 186, strikeF: 260 },
  ];

  const actions = [
    { num: '01', title: '找汇合点', desc: '看懂什么是「格」', tex: 'a \\lor b,\\ a \\land b', enterF: 368 },
    { num: '02', title: '认两张脸', desc: '一眼判「分配格」', tex: 'M_3,\\ N_5', enterF: 400 },
    { num: '03', title: '拆质因数', desc: '秒判「布尔代数」', tex: 'S_n', enterF: 432 },
  ];

  const big3Pop = anticipatePop(frame, 318, 16, {
    dipScale: 0.92,
    overshootScale: 1.07,
    crouchY: 5,
  });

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
        {/* Phase A: Title + Scary Textbook Jargon crossed out */}
        {phaseAOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 176,
              opacity: phaseAOp,
              transform: `translateY(${(phaseAOut * -26).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                opacity: lerp(0.85, 1, titleIn),
                transform: `translateY(${lerp(18, 0, titleIn).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 74,
                  fontWeight: 700,
                  color: PAPER.ink,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.16,
                }}
              >
                格与布尔代数
              </div>
              <div style={{ marginTop: 10 }}>
                <HandUnderline width={430} frame={frame} startF={22} durF={22} strokeWidth={5} />
              </div>
              <div
                style={{
                  marginTop: 22,
                  fontFamily: FONT_SANS,
                  fontSize: 30,
                  fontWeight: 500,
                  color: PAPER.muted,
                }}
              >
                3 步看懂 · 考场直接判
              </div>
            </div>

            <div style={{ marginTop: 84, display: 'flex', flexDirection: 'column', gap: 44 }}>
              {scaryTerms.map((item) => {
                const t = easeOutQuart(prog(frame, item.enterF, 16));
                const struck = frame >= item.strikeF;
                return (
                  <div
                    key={item.label}
                    style={{
                      position: 'relative',
                      paddingBottom: 24,
                      borderBottom: `1px solid ${PAPER.rule}`,
                      opacity: t * (struck ? 0.48 : 1),
                      transform: `translateX(${lerp(-20, 0, t).toFixed(1)}px)`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: 16,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: FONT_SERIF,
                          fontSize: 44,
                          fontWeight: 700,
                          color: PAPER.ink,
                        }}
                      >
                        {item.label}
                      </span>
                      <Tex math={item.sub} size={28} color={PAPER.muted} />
                    </div>
                    <HandStrike
                      width={920}
                      height={54}
                      frame={frame}
                      startF={item.strikeF}
                      durF={16}
                      color={PAPER.accent}
                      strokeWidth={5.2}
                      style={{ top: 6, left: -6 }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Phase B: 3 ultra-simple actions */}
        {frame >= 310 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 210,
              opacity: phaseBIn,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 132,
                  fontWeight: 700,
                  lineHeight: 0.95,
                  color: PAPER.accent,
                  transform: `scale(${big3Pop.scale.toFixed(4)}) translateY(${big3Pop.y.toFixed(1)}px)`,
                }}
              >
                3
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 58,
                    fontWeight: 700,
                    color: PAPER.ink,
                    lineHeight: 1.12,
                  }}
                >
                  个极简动作
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>
                  搞定考场 90% 的格与布尔代数大题
                </div>
              </div>
            </div>

            <div style={{ marginTop: 72, display: 'flex', flexDirection: 'column', gap: 40 }}>
              {actions.map((a) => {
                const t = easeOutQuart(prog(frame, a.enterF, 16));
                return (
                  <div
                    key={a.num}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingBottom: 28,
                      borderBottom: `1px solid ${PAPER.ruleStrong}`,
                      opacity: t,
                      transform: `translateY(${lerp(20, 0, t).toFixed(1)}px)`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 38,
                          fontWeight: 700,
                          color: PAPER.accent,
                        }}
                      >
                        {a.num}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_SERIF,
                          fontSize: 48,
                          fontWeight: 700,
                          color: PAPER.ink,
                        }}
                      >
                        {a.title}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_SANS,
                          fontSize: 28,
                          color: PAPER.muted,
                        }}
                      >
                        {a.desc}
                      </span>
                    </div>
                    <Tex math={a.tex} size={34} color={PAPER.accent} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — LATTICE: 30 秒看懂什么是格（S_6 菱形 + 5 点非格反例）
 * local 0..1460f, Obsidian Lab
 * ============================================================================ */
export const Scene02Lattice: React.FC<Ep09SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.12, x: 0, y: 28, rx: 4.0, ry: -2.4, rz: 0 },
    { f: 128, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: -0.8, rz: 0 },
    { f: 470, scale: 1.05, x: 0, y: -10, rx: 2.8, ry: 1.2, rz: 0.1 },
    { f: 655, scale: 1.05, x: 0, y: -16, rx: 2.8, ry: -1.2, rz: -0.1 },
    { f: 865, scale: 1.01, x: 0, y: -8, rx: 2.0, ry: 0, rz: 0 },
    { f: 1085, scale: 1.03, x: 0, y: 6, rx: 2.4, ry: 1.0, rz: 0 },
    { f: 1240, scale: 1.07, x: 0, y: -8, rx: 3.0, ry: -1.0, rz: 0 },
    { f: 1460, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 0: 30s intro (0..124)
  const p0Op = easeOutQuart(prog(frame, 8, 16)) * (1 - easeInOutCubic(prog(frame, 104, 20)));

  // Phase 1: S_6 diamond (126..1068)
  const p1In = easeOutQuart(prog(frame, 126, 18));
  const p1Out = easeInOutCubic(prog(frame, 1046, 22));
  const p1Op = p1In * (1 - p1Out);

  // Phase 2: 5-point non-lattice counterexample (1072..1460)
  const p2In = easeOutQuart(prog(frame, 1072, 20));

  const pick23 = frame >= 462;
  const showJoin = frame >= 520;
  const showMeet = frame >= 650;

  const s6Nodes: HasseNodeDef[] = [
    {
      id: '6',
      x: 240,
      y: 56,
      labelTex: '6',
      tone: showJoin ? 'accent' : 'normal',
      popStartF: showJoin ? 522 : undefined,
      sideNote: showJoin ? '最近唯一汇合点' : undefined,
      sideAlign: 'right',
      sideColor: LAB.accent,
      sideRevealF: 526,
    },
    {
      id: '2',
      x: 92,
      y: 196,
      labelTex: '2',
      tone: pick23 ? 'accent' : 'normal',
      popStartF: pick23 ? 464 : undefined,
    },
    {
      id: '3',
      x: 388,
      y: 196,
      labelTex: '3',
      tone: pick23 ? 'accent' : 'normal',
      popStartF: pick23 ? 470 : undefined,
    },
    {
      id: '1',
      x: 240,
      y: 336,
      labelTex: '1',
      tone: showMeet ? 'gold' : 'normal',
      popStartF: showMeet ? 654 : undefined,
      sideNote: showMeet ? '最近唯一分叉点' : undefined,
      sideAlign: 'right',
      sideColor: LAB.gold,
      sideRevealF: 658,
    },
  ];

  const s6Edges: HasseEdgeDef[] = [
    { from: '1', to: '2', drawStartF: 385, tone: showMeet ? 'gold' : 'normal', highlightStartF: 652 },
    { from: '1', to: '3', drawStartF: 392, tone: showMeet ? 'gold' : 'normal', highlightStartF: 652 },
    { from: '2', to: '6', drawStartF: 400, tone: showJoin ? 'accent' : 'normal', highlightStartF: 520 },
    { from: '3', to: '6', drawStartF: 408, tone: showJoin ? 'accent' : 'normal', highlightStartF: 520 },
  ];

  // Phase 2: 5-point non-lattice counterexample (top d, e; mid b, c; bottom a)
  const hlTopDE = frame >= 1115;
  const hlMidBC = frame >= 1212;
  const nlNodes: HasseNodeDef[] = [
    {
      id: 'd',
      x: 160,
      y: 58,
      labelTex: 'd',
      tone: hlTopDE ? 'gold' : 'normal',
      popStartF: hlTopDE ? 1118 : undefined,
    },
    {
      id: 'e',
      x: 360,
      y: 58,
      labelTex: 'e',
      tone: hlTopDE ? 'gold' : 'normal',
      popStartF: hlTopDE ? 1126 : undefined,
    },
    {
      id: 'b',
      x: 160,
      y: 212,
      labelTex: 'b',
      tone: hlMidBC ? 'accent' : 'normal',
      popStartF: hlMidBC ? 1214 : undefined,
    },
    {
      id: 'c',
      x: 360,
      y: 212,
      labelTex: 'c',
      tone: hlMidBC ? 'accent' : 'normal',
      popStartF: hlMidBC ? 1222 : undefined,
    },
    {
      id: 'a',
      x: 260,
      y: 356,
      labelTex: 'a',
      tone: hlMidBC ? 'muted' : 'normal',
    },
  ];
  const nlEdges: HasseEdgeDef[] = [
    { from: 'a', to: 'b', tone: hlMidBC ? 'muted' : 'normal' },
    { from: 'a', to: 'c', tone: hlMidBC ? 'muted' : 'normal' },
    { from: 'b', to: 'd', tone: hlMidBC ? 'accent' : 'normal', highlightStartF: 1212 },
    { from: 'b', to: 'e', tone: hlMidBC ? 'accent' : 'normal', highlightStartF: 1212 },
    { from: 'c', to: 'd', tone: hlMidBC ? 'accent' : 'normal', highlightStartF: 1212 },
    { from: 'c', to: 'e', tone: hlMidBC ? 'accent' : 'normal', highlightStartF: 1212 },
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
        {/* Phase 0: 30s Intro */}
        {frame < 130 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              paddingBottom: 140,
              opacity: p0Op,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 118, fontWeight: 700, color: LAB.accent, lineHeight: 1 }}>
              30s
            </div>
            <div style={{ marginTop: 22, fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: LAB.ink }}>
              看懂什么是「格」
            </div>
            <div style={{ marginTop: 22 }}>
              <Tex math="a \lor b \quad \longleftrightarrow \quad a \land b" size={44} color={LAB.muted} />
            </div>
          </div>
        )}

        {/* Phase 1: S_6 4-point diamond Hasse */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 138,
              opacity: p1Op,
              transform: `translateY(${lerp(18, 0, p1In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
              <Tex math="S_6 = \{1,\, 2,\, 3,\, 6\}" size={50} color={LAB.ink} />
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SANS,
                fontSize: 28,
                color: LAB.muted,
                opacity: easeOutCubic(prog(frame, 200, 16)),
              }}
            >
              6 的全部正因数 · 谁能整除谁，就从下往上连一条线
            </div>

            {/* Centerpiece 4-point diamond */}
            <div style={{ marginTop: 42, display: 'flex', justifyContent: 'center' }}>
              <HasseDiagram
                surface="lab"
                frame={frame}
                width={480}
                height={392}
                nodes={s6Nodes}
                edges={s6Edges}
                nodeRadius={36}
                labelSize={38}
                enterStartF={130}
              />
            </div>

            {/* Join & Meet equations revealed below the diagram */}
            <div
              style={{
                marginTop: 42,
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
              }}
            >
              {frame >= 518 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 18,
                    borderBottom: `1px solid ${LAB.rule}`,
                    opacity: easeOutCubic(prog(frame, 520, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: LAB.accent }}>
                    往上找最近汇合（最小公倍数）
                  </span>
                  <Tex math="2 \lor 3 = \operatorname{lcm}(2,3) = 6" size={36} color={LAB.ink} />
                </div>
              )}

              {frame >= 648 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 18,
                    borderBottom: `1px solid ${LAB.rule}`,
                    opacity: easeOutCubic(prog(frame, 650, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: LAB.gold }}>
                    往下找最近分叉（最大公约数）
                  </span>
                  <Tex math="2 \land 3 = \gcd(2,3) = 1" size={36} color={LAB.ink} />
                </div>
              )}

              {frame >= 855 && (
                <div
                  style={{
                    marginTop: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 14,
                    opacity: easeOutQuart(prog(frame, 858, 18)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: LAB.ink }}>
                    任意两点：往上唯一最近汇合、往下唯一最近分叉
                  </span>
                  <HandCheck size={40} frame={frame} startF={1010} durF={12} color={LAB.accent} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Phase 2: 5-point Non-lattice counterexample */}
        {frame >= 1068 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 146,
              opacity: p2In,
              transform: `translateY(${lerp(20, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: LAB.ink }}>
                反例 · 为什么它不是格？
              </div>
              <span style={{ fontFamily: FONT_MONO, fontSize: 28, color: LAB.accent, fontWeight: 700 }}>
                5 点反例
              </span>
            </div>

            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SANS,
                fontSize: 28,
                color: LAB.muted,
                opacity: easeOutCubic(prog(frame, 1112, 16)),
              }}
            >
              盯住顶上的 <Tex math="d,\, e" size={30} color={LAB.gold} /> ：往下找最近分叉点
            </div>

            {/* 5-point diagram with vermilion oval around competing b, c */}
            <div style={{ marginTop: 48, display: 'flex', justifyContent: 'center', position: 'relative' }}>
              <div style={{ position: 'relative', width: 520, height: 416 }}>
                <HasseDiagram
                  surface="lab"
                  frame={frame}
                  width={520}
                  height={416}
                  nodes={nlNodes}
                  edges={nlEdges}
                  nodeRadius={36}
                  labelSize={38}
                  enterStartF={1075}
                />
                {frame >= 1218 && (
                  <HandOval
                    width={318}
                    height={120}
                    frame={frame}
                    startF={1220}
                    durF={20}
                    color={LAB.accent}
                    strokeWidth={4.8}
                    style={{ position: 'absolute', left: 101, top: 152, zIndex: 5 }}
                  />
                )}
              </div>
            </div>

            {/* Explanation + Vermilion Cross */}
            <div
              style={{
                marginTop: 44,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 22,
              }}
            >
              {frame >= 1225 && (
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 32,
                    color: LAB.ink,
                    opacity: easeOutCubic(prog(frame, 1228, 16)),
                  }}
                >
                  <Tex math="b" size={36} color={LAB.accent} /> 和{' '}
                  <Tex math="c" size={36} color={LAB.accent} /> 平起平坐，谁也管不了谁，找不到「唯一最近」的下界！
                </div>
              )}

              {frame >= 1372 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    opacity: easeOutQuart(prog(frame, 1375, 14)),
                  }}
                >
                  <Tex math="\operatorname{glb}(d,\, e)\ \text{不存在}" size={42} color={LAB.accent} />
                  <Tex math="\Longrightarrow" size={36} color={LAB.muted} />
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.accent }}>
                    不是格
                  </span>
                  <HandCross size={52} frame={frame} startF={1382} durF={12} color={LAB.accent} />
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
 * SCENE 03 — DISTRIBUTIVE: 一眼判分配格（只认两张脸 M_3 & N_5）
 * local 0..1410f, Warm Paper
 * ============================================================================ */
export const Scene03Distributive: React.FC<Ep09SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 20, rx: 2.8, ry: -1.4, rz: 0 },
    { f: 225, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: 0.8, rz: 0 },
    { f: 470, scale: 1.02, x: 0, y: -4, rx: 2.2, ry: -0.8, rz: 0 },
    { f: 825, scale: 1.05, x: 0, y: -22, rx: 2.8, ry: 1.0, rz: 0 },
    { f: 1170, scale: 1.01, x: 0, y: -6, rx: 2.0, ry: 0, rz: 0 },
    { f: 1385, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
    { f: 1410, scale: 1.24, x: 0, y: 22, rx: 4.0, ry: -1.5, rz: 0, ease: 'cushioned' },
  ];

  // Phase 1: Distributive Law intro (0..315)
  const p1Out = easeInOutCubic(prog(frame, 300, 22));
  const p1Op = 1 - p1Out;

  // Phase 2: M3 & N5 two faces + M3 counterexample (318..1162)
  const p2In = easeOutQuart(prog(frame, 318, 20));
  const p2Out = easeInOutCubic(prog(frame, 1144, 20));
  const p2Op = p2In * (1 - p2Out);

  // Phase 3: Bonus corollary (<=4 points or chain) (1162..1410)
  const p3In = easeOutQuart(prog(frame, 1162, 20));

  const verifyingM3 = frame >= 818;
  const verLHS = frame >= 822;
  const verRHS = frame >= 980;
  const verCross = frame >= 1104;

  // M_3 coordinates (width=420, height=340)
  const m3Nodes: HasseNodeDef[] = [
    { id: 'e', x: 210, y: 46, labelTex: 'e', tone: verLHS && !verRHS ? 'accent' : 'normal' },
    { id: 'b', x: 74, y: 170, labelTex: 'b', tone: verifyingM3 ? 'accent' : 'normal', popStartF: verifyingM3 ? 824 : undefined },
    { id: 'c', x: 210, y: 170, labelTex: 'c', tone: verifyingM3 ? 'gold' : 'normal' },
    { id: 'd', x: 346, y: 170, labelTex: 'd', tone: verifyingM3 ? 'gold' : 'normal' },
    { id: 'a', x: 210, y: 294, labelTex: 'a', tone: verRHS ? 'accent' : 'normal', popStartF: verRHS ? 1055 : undefined },
  ];
  const m3Edges: HasseEdgeDef[] = [
    { from: 'a', to: 'b', tone: verRHS ? 'accent' : 'normal', highlightStartF: 985 },
    { from: 'a', to: 'c', tone: verRHS ? 'accent' : 'normal', highlightStartF: 985 },
    { from: 'a', to: 'd', tone: verRHS ? 'accent' : 'normal', highlightStartF: 985 },
    { from: 'b', to: 'e', tone: verLHS && !verRHS ? 'accent' : 'normal', highlightStartF: 840 },
    { from: 'c', to: 'e', tone: verLHS && !verRHS ? 'gold' : 'normal', highlightStartF: 840 },
    { from: 'd', to: 'e', tone: verLHS && !verRHS ? 'gold' : 'normal', highlightStartF: 840 },
  ];

  // N_5 coordinates (width=420, height=340)
  const n5Nodes: HasseNodeDef[] = [
    { id: 'e', x: 210, y: 46, labelTex: 'e' },
    { id: 'b', x: 86, y: 170, labelTex: 'b', tone: frame >= 626 && !verifyingM3 ? 'accent' : 'normal' },
    { id: 'd', x: 334, y: 118, labelTex: 'd', tone: frame >= 734 && !verifyingM3 ? 'accent' : 'normal' },
    { id: 'c', x: 334, y: 222, labelTex: 'c', tone: frame >= 734 && !verifyingM3 ? 'accent' : 'normal' },
    { id: 'a', x: 210, y: 294, labelTex: 'a' },
  ];
  const n5Edges: HasseEdgeDef[] = [
    { from: 'a', to: 'b' },
    { from: 'b', to: 'e' },
    { from: 'a', to: 'c' },
    { from: 'c', to: 'd', tone: frame >= 734 && !verifyingM3 ? 'accent' : 'normal', highlightStartF: 734 },
    { from: 'd', to: 'e' },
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
        {/* Phase 1: Analogy + Law */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 210,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -24).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.08em' }}>
              动作 02
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink }}>
              怎么一眼判「分配格」？
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={470} frame={frame} startF={24} durF={22} />
            </div>

            {frame >= 96 && (
              <div
                style={{
                  marginTop: 72,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 36,
                  opacity: easeOutQuart(prog(frame, 98, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 22, borderBottom: `1px solid ${PAPER.rule}` }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>小学乘法分配律</span>
                  <Tex math="a \times (b + c) = (a \times b) + (a \times c)" size={34} color={PAPER.muted} />
                </div>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 24, borderBottom: `1px solid ${PAPER.ruleStrong}` }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>格的分配律</span>
                  <div style={{ position: 'relative' }}>
                    <HighlightSweep frame={frame} startF={158} durF={20} style={{ left: -8, right: -8, bottom: 2, height: 26, zIndex: 0 }} />
                    <span style={{ position: 'relative', zIndex: 1 }}>
                      <Tex math="a \land (b \lor c) = (a \land b) \lor (a \land c)" size={38} color={PAPER.ink} />
                    </span>
                  </div>
                </div>
              </div>
            )}

            {frame >= 220 && (
              <div
                style={{
                  marginTop: 64,
                  fontFamily: FONT_SERIF,
                  fontSize: 42,
                  fontWeight: 700,
                  color: PAPER.ink,
                  lineHeight: 1.45,
                  opacity: easeOutQuart(prog(frame, 222, 18)),
                }}
              >
                考场不用逐个点硬算 →{' '}
                <span style={{ color: PAPER.accent }}>只要图里不藏着「两张脸」，就一定是分配格！</span>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Two Faces M3 & N5 side by side + 1-line M3 verification */}
        {p2Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 138,
              opacity: p2Op,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
              不含这两张脸 <Tex math="\iff" size={40} color={PAPER.accent} /> 分配格
            </div>

            {/* Side-by-side M3 & N5 */}
            <div
              style={{
                marginTop: 34,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 28,
              }}
            >
              {/* Left Face: M_3 */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: easeOutQuart(prog(frame, 466, 18)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.accent }}>
                    钻石格
                  </span>
                  <Tex math="M_3" size={40} color={PAPER.accent} />
                </div>
                <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                  中间 3 点并排站
                </div>
                <div style={{ marginTop: 14 }}>
                  <HasseDiagram
                    surface="paper"
                    frame={frame}
                    width={420}
                    height={340}
                    nodes={m3Nodes}
                    edges={m3Edges}
                    nodeRadius={30}
                    labelSize={34}
                    enterStartF={468}
                  />
                </div>
              </div>

              <div style={{ width: 1, height: 390, backgroundColor: PAPER.rule, marginTop: 28 }} />

              {/* Right Face: N_5 */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: easeOutQuart(prog(frame, 624, 18)) * (verifyingM3 ? 0.34 : 1),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
                    五角格
                  </span>
                  <Tex math="N_5" size={40} color={PAPER.ink} />
                </div>
                <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                  左 1 点 · 右 2 点一上一下
                </div>
                <div style={{ marginTop: 14 }}>
                  <HasseDiagram
                    surface="paper"
                    frame={frame}
                    width={420}
                    height={340}
                    nodes={n5Nodes}
                    edges={n5Edges}
                    nodeRadius={30}
                    labelSize={34}
                    enterStartF={626}
                  />
                </div>
              </div>
            </div>

            {/* M3 1-line counterexample verification */}
            {verifyingM3 && (
              <div
                style={{
                  marginTop: 38,
                  paddingTop: 28,
                  borderTop: `1px solid ${PAPER.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 24,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutCubic(prog(frame, 822, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: PAPER.muted }}>
                    在 <Tex math="M_3" size={28} color={PAPER.accent} /> 验左边
                  </span>
                  <Tex math="b \land (c \lor d) = b \land e = b" size={42} color={PAPER.ink} />
                </div>

                {verRHS && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 982, 16)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: PAPER.muted }}>
                      拆开验右边
                    </span>
                    <Tex math="(b \land c) \lor (b \land d) = a \lor a = a" size={42} color={PAPER.ink} />
                  </div>
                )}

                {verCross && (
                  <div
                    style={{
                      marginTop: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 18,
                      opacity: easeOutQuart(prog(frame, 1106, 14)),
                    }}
                  >
                    <Tex math="b \neq a" size={48} color={PAPER.accent} />
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.accent }}>
                      不满足分配律
                    </span>
                    <HandCross size={46} frame={frame} startF={1112} durF={12} color={PAPER.accent} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Phase 3: Bonus Corollary */}
        {frame >= 1160 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 230,
              opacity: p3In,
              transform: `translateY(${lerp(20, 0, p3In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.06em' }}>
              送分推论
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: PAPER.ink }}>
              <Tex math="M_3,\, N_5" size={56} color={PAPER.accent} /> 至少需要 5 个点
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={440} frame={frame} startF={1185} durF={20} />
            </div>

            <div style={{ marginTop: 68, display: 'flex', flexDirection: 'column', gap: 44 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: 30,
                  borderBottom: `1px solid ${PAPER.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 1246, 16)),
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                    少于 5 个点的格
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <Tex math="|L| \le 4 \implies \text{一定是分配格}" size={34} color={PAPER.muted} />
                  </div>
                </div>
                <HandCheck size={48} frame={frame} startF={1268} durF={12} color={PAPER.accent} />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: 30,
                  borderBottom: `1px solid ${PAPER.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 1298, 16)),
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                    排成一条直线的链
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <Tex math="a_1 < a_2 < \dots < a_n \implies \text{一定是分配格}" size={34} color={PAPER.muted} />
                  </div>
                </div>
                <HandCheck size={48} frame={frame} startF={1322} durF={12} color={PAPER.accent} />
              </div>
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
