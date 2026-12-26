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
  HandCross,
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  BonusEdgeDef,
  BonusHasseDiagram,
  BonusNodeDef,
} from './HasseBonusPrimitives';
import { Ep09bSceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — FIX CONTRAST: 两种一笔手术治好蝴蝶结 + 一句口诀收尾
 * local 0..990f, Obsidian Lab
 * ============================================================================ */
export const Scene04FixContrast: React.FC<Ep09bSceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.09, x: 0, y: 20, rx: 3.4, ry: -1.8, rz: 0 },
    { f: 110, scale: 1.02, x: 0, y: 2, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 350, scale: 1.03, x: 0, y: 0, rx: 2.2, ry: 0.8, rz: 0 },
    { f: 600, scale: 1.03, x: 0, y: -6, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 785, scale: 1.01, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
    { f: 960, scale: 1.01, x: 0, y: -4, rx: 1.8, ry: 0, rz: 0 },
    { f: 990, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase A (0..346): Surgery A — add center intersection m (7-point double-diamond)
  const pAOut = easeInOutCubic(prog(frame, 330, 16));
  const pAOp = 1 - pAOut;

  // Phase B (346..776): Surgery B — delete crossing edge c-d
  const pBIn = easeOutQuart(prog(frame, 346, 16));
  const pBOut = easeInOutCubic(prog(frame, 758, 18));
  const pBOp = pBIn * (1 - pBOut);

  // Phase C (776..990): Side-by-side comparison + closing mnemonic
  const pCIn = easeOutQuart(prog(frame, 776, 18));

  // --- Surgery A Diagram (560 x 412) ---
  const mBorn = frame >= 112;
  const aNodes: BonusNodeDef[] = [
    { id: 'f', x: 280, y: 38, labelTex: 'f' },
    { id: 'd', x: 148, y: 126, labelTex: 'd', tone: mBorn && frame >= 210 ? 'gold' : 'normal' },
    { id: 'e', x: 412, y: 126, labelTex: 'e', tone: mBorn && frame >= 210 ? 'gold' : 'normal' },
    {
      id: 'm',
      x: 280,
      y: 206,
      labelTex: 'm',
      tone: 'accent',
      appearStartF: 112,
      popStartF: 116,
    },
    { id: 'b', x: 148, y: 286, labelTex: 'b', tone: mBorn && frame >= 210 ? 'gold' : 'normal' },
    { id: 'c', x: 412, y: 286, labelTex: 'c', tone: mBorn && frame >= 210 ? 'gold' : 'normal' },
    { id: 'a', x: 280, y: 374, labelTex: 'a' },
  ];
  // Before mBorn: standard bowtie edges; once mBorn: b-d and c-e become transitive (fade out cleanly)
  // while b-m, c-m, m-d, m-e form the 7-point double-diamond!
  const aEdges: BonusEdgeDef[] = [
    { from: 'a', to: 'b' },
    { from: 'a', to: 'c' },
    { from: 'b', to: 'd', fadeOutStartF: 112, dashed: mBorn },
    { from: 'c', to: 'e', fadeOutStartF: 112, dashed: mBorn },
    {
      from: 'b',
      to: 'm',
      tone: mBorn ? 'gold' : 'normal',
      highlightStartF: 124,
      arrowDir: frame >= 210 ? 'up' : 'none',
      arrowStartF: 214,
    },
    {
      from: 'c',
      to: 'm',
      tone: mBorn ? 'gold' : 'normal',
      highlightStartF: 124,
      arrowDir: frame >= 210 ? 'up' : 'none',
      arrowStartF: 214,
    },
    {
      from: 'm',
      to: 'd',
      tone: mBorn ? 'gold' : 'normal',
      highlightStartF: 136,
      arrowDir: frame >= 245 ? 'down' : 'none',
      arrowStartF: 248,
    },
    {
      from: 'm',
      to: 'e',
      tone: mBorn ? 'gold' : 'normal',
      highlightStartF: 136,
      arrowDir: frame >= 245 ? 'down' : 'none',
      arrowStartF: 248,
    },
    { from: 'd', to: 'f' },
    { from: 'e', to: 'f' },
  ];

  // --- Surgery B Diagram (560 x 412): remove crossing edge c-d ---
  const bCut = frame >= 384;
  const bUpPhase = frame >= 455 && frame < 600;
  const bDownPhase = frame >= 600;

  const bNodes: BonusNodeDef[] = [
    { id: 'f', x: 280, y: 38, labelTex: 'f', tone: bUpPhase ? 'gold' : 'normal' },
    {
      id: 'd',
      x: 148,
      y: 134,
      labelTex: 'd',
      tone: bDownPhase ? 'accent' : 'normal',
      popStartF: bDownPhase ? 604 : undefined,
    },
    {
      id: 'e',
      x: 412,
      y: 134,
      labelTex: 'e',
      tone: bUpPhase ? 'accent' : bDownPhase ? 'accent' : 'normal',
      popStartF: bUpPhase ? 520 : bDownPhase ? 612 : undefined,
      sideNote: bUpPhase ? '唯一最低 e' : undefined,
      sideAlign: 'right',
      sideColor: LAB.accent,
      sideRevealF: 525,
    },
    {
      id: 'b',
      x: 148,
      y: 278,
      labelTex: 'b',
      tone: bUpPhase ? 'accent' : bDownPhase ? 'gold' : 'normal',
      popStartF: bUpPhase ? 460 : bDownPhase ? 668 : undefined,
      sideNote: bDownPhase ? '唯一最高 b' : undefined,
      sideAlign: 'left',
      sideColor: LAB.gold,
      sideRevealF: 672,
    },
    {
      id: 'c',
      x: 412,
      y: 278,
      labelTex: 'c',
      tone: bUpPhase ? 'accent' : 'normal',
      popStartF: bUpPhase ? 468 : undefined,
    },
    { id: 'a', x: 280, y: 374, labelTex: 'a', tone: bDownPhase ? 'gold' : 'normal' },
  ];
  const bEdges: BonusEdgeDef[] = [
    {
      from: 'a',
      to: 'b',
      tone: bDownPhase ? 'gold' : 'normal',
      highlightStartF: 632,
      arrowDir: bDownPhase ? 'down' : 'none',
      arrowStartF: 636,
    },
    { from: 'a', to: 'c' },
    {
      from: 'b',
      to: 'd',
      tone: bDownPhase ? 'gold' : 'normal',
      highlightStartF: 612,
      arrowDir: bDownPhase ? 'down' : 'none',
      arrowStartF: 616,
    },
    {
      from: 'b',
      to: 'e',
      tone: bUpPhase ? 'gold' : bDownPhase ? 'gold' : 'normal',
      highlightStartF: bDownPhase ? 620 : 472,
      arrowDir: bUpPhase ? 'up' : bDownPhase ? 'down' : 'none',
      arrowStartF: bDownPhase ? 624 : 476,
    },
    {
      from: 'c',
      to: 'd',
      tone: bCut ? 'accent' : 'normal',
      dashed: bCut,
      fadeOutStartF: 388,
    },
    {
      from: 'c',
      to: 'e',
      tone: bUpPhase ? 'gold' : 'normal',
      highlightStartF: 482,
      arrowDir: bUpPhase ? 'up' : 'none',
      arrowStartF: 486,
    },
    { from: 'd', to: 'f' },
    {
      from: 'e',
      to: 'f',
      tone: bUpPhase ? 'gold' : 'normal',
      highlightStartF: 496,
      arrowDir: bUpPhase ? 'up' : 'none',
      arrowStartF: 500,
    },
  ];

  // --- Phase C Mini Comparison Diagrams (260 x 260 each) ---
  const miniANodes: BonusNodeDef[] = [
    { id: 'f', x: 130, y: 24, labelTex: 'f' },
    { id: 'd', x: 60, y: 78, labelTex: 'd' },
    { id: 'e', x: 200, y: 78, labelTex: 'e' },
    { id: 'm', x: 130, y: 130, labelTex: 'm', tone: 'accent' },
    { id: 'b', x: 60, y: 182, labelTex: 'b' },
    { id: 'c', x: 200, y: 182, labelTex: 'c' },
    { id: 'a', x: 130, y: 236, labelTex: 'a' },
  ];
  const miniAEdges: BonusEdgeDef[] = [
    { from: 'a', to: 'b' },
    { from: 'a', to: 'c' },
    { from: 'b', to: 'm', tone: 'gold' },
    { from: 'c', to: 'm', tone: 'gold' },
    { from: 'm', to: 'd', tone: 'gold' },
    { from: 'm', to: 'e', tone: 'gold' },
    { from: 'd', to: 'f' },
    { from: 'e', to: 'f' },
  ];

  const miniBNodes: BonusNodeDef[] = [
    { id: 'f', x: 130, y: 24, labelTex: 'f' },
    { id: 'd', x: 60, y: 84, labelTex: 'd' },
    { id: 'e', x: 200, y: 84, labelTex: 'e', tone: 'accent' },
    { id: 'b', x: 60, y: 176, labelTex: 'b', tone: 'gold' },
    { id: 'c', x: 200, y: 176, labelTex: 'c' },
    { id: 'a', x: 130, y: 236, labelTex: 'a' },
  ];
  const miniBEdges: BonusEdgeDef[] = [
    { from: 'a', to: 'b' },
    { from: 'a', to: 'c' },
    { from: 'b', to: 'd' },
    { from: 'b', to: 'e', tone: 'gold' },
    { from: 'c', to: 'e', tone: 'gold' },
    { from: 'd', to: 'f' },
    { from: 'e', to: 'f' },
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
        {/* Phase A: Surgery A — Add center node m */}
        {pAOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 124,
              opacity: pAOp,
              transform: `translateY(${(pAOut * -20).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
                手术 A · 加 1 个交点
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>
                一笔治好蝴蝶结
              </span>
            </div>
            <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: LAB.ink }}>
              交叉正中加交点 <Tex math="m" size={52} color={LAB.accent} /> → 上下双菱形
            </div>

            <div style={{ marginTop: 28, display: 'flex', justifyContent: 'center' }}>
              <BonusHasseDiagram
                surface="lab"
                frame={frame}
                width={560}
                height={412}
                nodes={aNodes}
                edges={aEdges}
                nodeRadius={32}
                labelSize={34}
                enterStartF={8}
              />
            </div>

            {frame >= 200 && (
              <div
                style={{
                  marginTop: 28,
                  paddingTop: 24,
                  borderTop: `1.5px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 20,
                  opacity: easeOutQuart(prog(frame, 204, 16)),
                }}
              >
                <Tex
                  math="\operatorname{lub}\{b, c\} = m,\qquad \operatorname{glb}\{d, e\} = m"
                  size={38}
                  color={LAB.gold}
                />
                {frame >= 302 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      opacity: easeOutQuart(prog(frame, 304, 12)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: LAB.ink }}>
                      上下界全汇到 <Tex math="m" size={44} color={LAB.accent} /> · 立刻成格
                    </span>
                    <HandCheck size={46} frame={frame} startF={308} durF={12} color={LAB.accent} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Phase B: Surgery B — Delete crossing edge c-d */}
        {frame >= 344 && pBOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 124,
              opacity: pBOp,
              transform: `translateY(${lerp(18, 0, pBIn).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
                手术 B · 拆 1 根交叉线
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>
                打破对称平手
              </span>
            </div>
            <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: LAB.ink }}>
              删掉斜线 <Tex math="c\text{-}d" size={50} color={LAB.accent} /> → 立刻成格
            </div>

            <div style={{ marginTop: 28, display: 'flex', justifyContent: 'center' }}>
              <div style={{ position: 'relative', width: 560, height: 412 }}>
                <BonusHasseDiagram
                  surface="lab"
                  frame={frame}
                  width={560}
                  height={412}
                  nodes={bNodes}
                  edges={bEdges}
                  nodeRadius={32}
                  labelSize={34}
                  enterStartF={348}
                />
                {/* Crisp red cross right over the deleted c-d edge */}
                {bCut && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 256,
                      top: 182,
                      zIndex: 6,
                    }}
                  >
                    <HandCross size={48} frame={frame} startF={392} durF={12} color={LAB.accent} strokeWidth={5.2} />
                  </div>
                )}
              </div>
            </div>

            <div
              style={{
                marginTop: 26,
                paddingTop: 22,
                borderTop: `1.5px solid ${LAB.ruleStrong}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
              }}
            >
              {frame >= 455 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutCubic(prog(frame, 458, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.muted }}>
                    <Tex math="\{b, c\}" size={32} color={LAB.accent} /> 上界只剩{' '}
                    <Tex math="\{e, f\}" size={32} color={LAB.gold} />
                  </span>
                  <Tex math="\operatorname{lub}\{b, c\} = e" size={38} color={LAB.accent} />
                </div>
              )}

              {frame >= 600 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutCubic(prog(frame, 604, 16)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.muted }}>
                    <Tex math="\{d, e\}" size={32} color={LAB.accent} /> 下界只剩{' '}
                    <Tex math="\{a, b\}" size={32} color={LAB.gold} />
                  </span>
                  <Tex math="\operatorname{glb}\{d, e\} = b" size={38} color={LAB.gold} />
                </div>
              )}

              {frame >= 730 && (
                <div
                  style={{
                    marginTop: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 14,
                    opacity: easeOutQuart(prog(frame, 732, 12)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: LAB.ink }}>
                    上下界全部唯一 · 是格
                  </span>
                  <HandCheck size={44} frame={frame} startF={736} durF={12} color={LAB.accent} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Phase C: Side-by-Side Comparison + Closing Mnemonic */}
        {frame >= 774 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 136,
              opacity: pCIn,
              transform: `translateY(${lerp(18, 0, pCIn).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: LAB.ink }}>
              考场秒判口诀
            </div>

            {/* Compact side-by-side cured lattices */}
            <div
              style={{
                marginTop: 34,
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 32,
                paddingBottom: 32,
                borderBottom: `1.5px solid ${LAB.ruleStrong}`,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                <BonusHasseDiagram
                  surface="lab"
                  frame={frame}
                  width={260}
                  height={260}
                  nodes={miniANodes}
                  edges={miniAEdges}
                  nodeRadius={20}
                  labelSize={22}
                  enterStartF={778}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: LAB.ink }}>
                    加交点 <Tex math="m" size={28} color={LAB.accent} /> · 是格
                  </span>
                  <HandCheck size={30} frame={frame} startF={795} durF={10} color={LAB.accent} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                <BonusHasseDiagram
                  surface="lab"
                  frame={frame}
                  width={260}
                  height={260}
                  nodes={miniBNodes}
                  edges={miniBEdges}
                  nodeRadius={20}
                  labelSize={22}
                  enterStartF={786}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: LAB.ink }}>
                    拆斜线 <Tex math="c\text{-}d" size={28} color={LAB.gold} /> · 是格
                  </span>
                  <HandCheck size={30} frame={frame} startF={805} durF={10} color={LAB.accent} />
                </div>
              </div>
            </div>

            {/* Two-step closing mnemonic */}
            <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 34 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 20,
                  opacity: easeOutQuart(prog(frame, 790, 16)),
                }}
              >
                <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 700, color: LAB.gold }}>
                  01
                </span>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: LAB.ink }}>
                  先查 <span style={{ color: LAB.gold }}>顶底封没封</span>
                </span>
              </div>

              {frame >= 864 && (
                <div style={{ opacity: easeOutQuart(prog(frame, 866, 16)) }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 700, color: LAB.accent }}>
                      02
                    </span>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: LAB.ink, lineHeight: 1.32 }}>
                      再盯中间有没有{' '}
                      <span style={{ color: LAB.accent }}>「无交点的双人蝴蝶结」</span>
                    </span>
                  </div>
                  <div style={{ marginTop: 12, marginLeft: 400 }}>
                    <HandUnderline width={475} frame={frame} startF={898} durF={20} color={LAB.accent} strokeWidth={5} />
                  </div>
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
 * SCENE 05 — QUIZ HOLD: 3 道看图/实战秒判自测题
 * Safe zone: left 76, right 110, top 138..1120
 * local 0..630f, FREEZE_LOCAL = 570 (last sub ends at 562 -> 60 frozen frames!)
 * ============================================================================ */
export const Scene05Quiz: React.FC<Ep09bSceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 570;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.0, ry: -0.8, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.6, ry: 0, rz: 0 },
    { f: 380, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Q1: 4-point double-bottom (a->c, b->c, c->d)
  const q1Nodes: BonusNodeDef[] = [
    { id: 'd', x: 120, y: 28, labelTex: 'd' },
    { id: 'c', x: 120, y: 112, labelTex: 'c' },
    { id: 'a', x: 48, y: 196, labelTex: 'a' },
    { id: 'b', x: 192, y: 196, labelTex: 'b' },
  ];
  const q1Edges: BonusEdgeDef[] = [
    { from: 'a', to: 'c' },
    { from: 'b', to: 'c' },
    { from: 'c', to: 'd' },
  ];

  // Q2: 5-point pentagon N_5 (a->b->d->e, a->c->e)
  const q2Nodes: BonusNodeDef[] = [
    { id: 'e', x: 120, y: 28, labelTex: 'e' },
    { id: 'd', x: 46, y: 84, labelTex: 'd' },
    { id: 'b', x: 46, y: 146, labelTex: 'b' },
    { id: 'c', x: 194, y: 115, labelTex: 'c' },
    { id: 'a', x: 120, y: 198, labelTex: 'a' },
  ];
  const q2Edges: BonusEdgeDef[] = [
    { from: 'a', to: 'b' },
    { from: 'b', to: 'd' },
    { from: 'd', to: 'e' },
    { from: 'a', to: 'c' },
    { from: 'c', to: 'e' },
  ];

  const q1In = easeOutQuart(prog(f, 96, 18));
  const q2In = easeOutQuart(prog(f, 194, 18));
  const q3In = easeOutQuart(prog(f, 310, 18));
  const footIn = easeOutCubic(prog(f, 456, 18));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={f}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="pull-out"
        exitStyle="cut"
        freezeFrame={FREEZE_LOCAL}
        breathIntensity={f >= 380 ? 0 : 0.65}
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
          {/* Title */}
          <div style={{ fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: PAPER.ink }}>
            截屏自测 · 3 道看图小练
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={450} frame={f} startF={18} durF={20} color={PAPER.accent} />
          </div>

          {/* Q1 & Q2 Side-by-Side (y ≈ 242..680) */}
          <div
            style={{
              marginTop: 38,
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 36,
              paddingBottom: 28,
              borderBottom: `1.5px solid ${PAPER.ruleStrong}`,
            }}
          >
            {/* Question 01 */}
            <div
              style={{
                opacity: q1In,
                transform: `translateY(${lerp(16, 0, q1In).toFixed(1)}px)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                  01
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.muted }}>
                  10 秒热身
                </span>
              </div>

              <div style={{ marginTop: 18, width: '100%', display: 'flex', justifyContent: 'center' }}>
                <BonusHasseDiagram
                  surface="paper"
                  frame={f}
                  width={240}
                  height={226}
                  nodes={q1Nodes}
                  edges={q1Edges}
                  nodeRadius={24}
                  labelSize={28}
                  enterStartF={98}
                />
              </div>

              <div
                style={{
                  marginTop: 18,
                  width: '100%',
                  textAlign: 'center',
                  fontFamily: FONT_SERIF,
                  fontSize: 30,
                  fontWeight: 700,
                  color: PAPER.ink,
                }}
              >
                这个 4 点图是格吗？
              </div>
            </div>

            {/* Question 02 */}
            <div
              style={{
                opacity: q2In,
                transform: `translateY(${lerp(16, 0, q2In).toFixed(1)}px)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                paddingLeft: 18,
                borderLeft: `1px solid ${PAPER.rule}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                  02
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.muted }}>
                  防误杀陷阱
                </span>
              </div>

              <div style={{ marginTop: 18, width: '100%', display: 'flex', justifyContent: 'center' }}>
                <BonusHasseDiagram
                  surface="paper"
                  frame={f}
                  width={240}
                  height={226}
                  nodes={q2Nodes}
                  edges={q2Edges}
                  nodeRadius={23}
                  labelSize={26}
                  enterStartF={196}
                />
              </div>

              <div
                style={{
                  marginTop: 18,
                  width: '100%',
                  textAlign: 'center',
                  fontFamily: FONT_SERIF,
                  fontSize: 30,
                  fontWeight: 700,
                  color: PAPER.ink,
                }}
              >
                五边形 <Tex math="N_5" size={30} color={PAPER.accent} /> 是格吗？
              </div>
            </div>
          </div>

          {/* Question 03 (full width, y ≈ 700..990) */}
          <div
            style={{
              marginTop: 30,
              paddingBottom: 28,
              borderBottom: `1.5px solid ${PAPER.ruleStrong}`,
              opacity: q3In,
              transform: `translateY(${lerp(16, 0, q3In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                03
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PAPER.muted }}>
                期末真题高频变形
              </span>
            </div>

            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SERIF,
                fontSize: 32,
                fontWeight: 700,
                color: PAPER.ink,
                lineHeight: 1.52,
              }}
            >
              整除偏序集{' '}
              <Tex math="\langle \{1,\, 2,\, 3,\, 12,\, 18,\, 36\},\, \mid \rangle" size={34} color={PAPER.accent} />{' '}
              是不是格？
            </div>
            <div style={{ marginTop: 12, fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>
              画哈斯图说明理由（提示：看看中间哪个数不见了？）
            </div>
          </div>

          {/* Footer inside safe zone (y ≈ 1040..1090 < 1120) */}
          {f >= 454 && (
            <div
              style={{
                marginTop: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: footIn,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整解析与考场写法见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                EP09 番外 · 哈斯图判格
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
