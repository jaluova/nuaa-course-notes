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
import {
  DirectedGraph,
  GraphEdgeDef,
  GraphNodeDef,
  MatrixCellSpec,
  RelationMatrix4,
} from './RelationPrimitives';

export interface Ep04SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 01 — HOOK: 直击二元关系两大失分惨案 (0..530f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep04SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 4, y: 26, rx: 3.2, ry: -1.8, rz: -0.15 },
    { f: 140, scale: 1.02, x: 0, y: 8, rx: 2.4, ry: -0.6, rz: 0 },
    { f: 260, scale: 1.05, x: 0, y: -10, rx: 2.8, ry: 1.2, rz: 0.1 },
    { f: 320, scale: 1.01, x: 0, y: -12, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 485, scale: 1.04, x: 0, y: -8, rx: 2.2, ry: 0, rz: 0 },
    { f: 530, scale: 1.3, x: 0, y: 20, rx: 4.5, ry: -1.6, rz: 0, ease: 'cushioned' },
  ];

  const titleIn = easeOutQuart(prog(frame, 0, 18));
  const phaseAOut = easeInOutCubic(prog(frame, 282, 20));
  const phaseAOp = 1 - phaseAOut;
  const phaseBIn = easeOutQuart(prog(frame, 298, 20));

  const big2Pop = anticipatePop(frame, 304, 16, {
    dipScale: 0.92,
    overshootScale: 1.08,
    crouchY: 4,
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
        {/* Phase A: Two Classic Exam Disasters */}
        {phaseAOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 158,
              opacity: phaseAOp,
              transform: `translateY(${(phaseAOut * -24).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                opacity: lerp(0.85, 1, titleIn),
                transform: `translateY(${lerp(16, 0, titleIn).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 72,
                  fontWeight: 700,
                  color: PAPER.ink,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.16,
                }}
              >
                二元关系与哈斯图
              </div>
              <div style={{ marginTop: 10 }}>
                <HandUnderline width={540} frame={frame} startF={18} durF={22} strokeWidth={5} />
              </div>
              <div
                style={{
                  marginTop: 20,
                  fontFamily: FONT_SANS,
                  fontSize: 30,
                  fontWeight: 500,
                  color: PAPER.muted,
                }}
              >
                三大闭包补边法 · 8 元素双范围铁律
              </div>
            </div>

            <div style={{ marginTop: 72, display: 'flex', flexDirection: 'column', gap: 46 }}>
              {/* Pitfall 1: Closures */}
              {frame >= 68 && (
                <div
                  style={{
                    paddingBottom: 30,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 70, 16)),
                    transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 70, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                        问 1
                      </span>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.ink }}>
                        求三大闭包
                      </span>
                    </div>
                    <Tex math="r(R),\ s(R),\ t(R)" size={38} color={PAPER.ink} />
                  </div>
                  <div
                    style={{
                      marginTop: 18,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontFamily: FONT_SANS,
                      fontSize: 28,
                      color: PAPER.muted,
                    }}
                  >
                    <span>三个字母对应什么？补哪些边？全混成一团</span>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                      ?
                    </span>
                  </div>
                </div>
              )}

              {/* Pitfall 2: Hasse lub(B) */}
              {frame >= 150 && (
                <div
                  style={{
                    position: 'relative',
                    paddingBottom: 30,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 152, 16)),
                    transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 152, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                        问 2
                      </span>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.ink }}>
                        求子集 <Tex math="B" size={40} color={PAPER.ink} /> 的上确界
                      </span>
                    </div>
                    <Tex math="\operatorname{lub}(B)" size={38} color={PAPER.ink} />
                  </div>
                  <div
                    style={{
                      position: 'relative',
                      marginTop: 18,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 29, color: PAPER.muted }}>
                      只在子集 <Tex math="B" size={30} color={PAPER.muted} /> 里面硬找最大那个……
                    </span>
                    <HandCross size={46} frame={frame} startF={254} durF={12} color={PAPER.accent} />
                    <HandStrike
                      width={520}
                      height={42}
                      frame={frame}
                      startF={242}
                      durF={16}
                      color={PAPER.accent}
                      strokeWidth={4.8}
                      style={{ top: 2, left: -4 }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Phase B: Two Golden One-Liners */}
        {frame >= 294 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 215,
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
                  transform: `scale(${big2Pop.scale.toFixed(4)}) translateY(${big2Pop.y.toFixed(1)}px)`,
                }}
              >
                2
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: PAPER.ink, lineHeight: 1.12 }}>
                  句考场铁律
                </div>
                <div style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>
                  闭环吃透闭包补边与哈斯图 8 元素
                </div>
              </div>
            </div>

            <div style={{ marginTop: 76, display: 'flex', flexDirection: 'column', gap: 46 }}>
              {/* Core Sentence 1 */}
              {frame >= 312 && (
                <div
                  style={{
                    paddingBottom: 34,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 314, 16)),
                    transform: `translateY(${lerp(20, 0, easeOutQuart(prog(frame, 314, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                        01
                      </span>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 46, fontWeight: 700, color: PAPER.ink }}>
                        闭包 = 按规矩补最少的边
                      </span>
                    </div>
                    <Tex math="r,\ s,\ t" size={36} color={PAPER.accent} />
                  </div>
                </div>
              )}

              {/* Core Sentence 2 */}
              {frame >= 384 && (
                <div
                  style={{
                    paddingBottom: 34,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 386, 16)),
                    transform: `translateY(${lerp(20, 0, easeOutQuart(prog(frame, 386, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                        02
                      </span>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: PAPER.ink }}>
                        四元看框内，四界看全图
                      </span>
                    </div>
                    <Tex math="B \subseteq A" size={36} color={PAPER.accent} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — CLOSURES: 三大闭包 = 给有向图打最省的补丁 (local 0..1320f, Lab)
 * ============================================================================ */
export const Scene02Closures: React.FC<Ep04SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.1, x: 0, y: 24, rx: 3.6, ry: -2.0, rz: 0 },
    { f: 155, scale: 1.03, x: 0, y: 4, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 275, scale: 1.01, x: 0, y: 0, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 485, scale: 1.03, x: 0, y: -6, rx: 2.4, ry: -0.8, rz: 0 },
    { f: 715, scale: 1.03, x: 0, y: -6, rx: 2.4, ry: 0.8, rz: 0 },
    { f: 965, scale: 1.04, x: 0, y: -10, rx: 2.6, ry: -0.6, rz: 0 },
    { f: 1280, scale: 1.02, x: 0, y: -6, rx: 2.0, ry: 0, rz: 0 },
    { f: 1320, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 0: Hero intro (0..150)
  const p0Op = easeOutQuart(prog(frame, 6, 16)) * (1 - easeInOutCubic(prog(frame, 134, 18)));

  // Phase 1: Symbol translation <1,2> -> arrow (152..262)
  const p1Op = easeOutQuart(prog(frame, 152, 16)) * (1 - easeInOutCubic(prog(frame, 246, 18)));

  // Phase 2: 4-node chain + synced 4x4 matrix (264..1320)
  const p2In = easeOutQuart(prog(frame, 264, 18));

  const mode: 'base' | 'r' | 's' | 't' =
    frame >= 956 ? 't' : frame >= 706 ? 's' : frame >= 474 ? 'r' : 'base';

  const chainNodes: GraphNodeDef[] = [
    { id: '1', x: 134, y: 186, labelTex: '1', tone: mode === 'r' && frame >= 594 ? 'accent' : 'normal', popStartF: mode === 'r' ? 594 : undefined },
    { id: '2', x: 354, y: 186, labelTex: '2', tone: mode === 'r' && frame >= 606 ? 'accent' : 'normal', popStartF: mode === 'r' ? 606 : undefined },
    { id: '3', x: 574, y: 186, labelTex: '3', tone: mode === 'r' && frame >= 618 ? 'accent' : 'normal', popStartF: mode === 'r' ? 618 : undefined },
    { id: '4', x: 794, y: 186, labelTex: '4', tone: mode === 'r' && frame >= 630 ? 'accent' : 'normal', popStartF: mode === 'r' ? 630 : undefined },
  ];

  const baseEdges: GraphEdgeDef[] = [
    { from: '1', to: '2', drawStartF: 280, tone: 'normal' },
    { from: '2', to: '3', drawStartF: 306, tone: 'normal' },
    { from: '3', to: '4', drawStartF: 332, tone: 'normal' },
  ];

  const modeEdges: GraphEdgeDef[] =
    mode === 'r'
      ? [
          { from: '1', to: '1', loopAngleDeg: -90, tone: 'accent', drawStartF: 594 },
          { from: '2', to: '2', loopAngleDeg: -90, tone: 'accent', drawStartF: 606 },
          { from: '3', to: '3', loopAngleDeg: -90, tone: 'accent', drawStartF: 618 },
          { from: '4', to: '4', loopAngleDeg: -90, tone: 'accent', drawStartF: 630 },
        ]
      : mode === 's'
      ? [
          { from: '2', to: '1', curve: -48, tone: 'accent', drawStartF: 810 },
          { from: '3', to: '2', curve: -48, tone: 'accent', drawStartF: 826 },
          { from: '4', to: '3', curve: -48, tone: 'accent', drawStartF: 842 },
        ]
      : mode === 't'
      ? [
          { from: '1', to: '3', curve: -88, tone: 'accent', drawStartF: 1126, drawDurF: 18 },
          { from: '2', to: '4', curve: 88, tone: 'accent', drawStartF: 1152, drawDurF: 18 },
          { from: '1', to: '4', curve: -146, tone: 'accent', drawStartF: 1184, drawDurF: 20 },
        ]
      : [];

  // Build synchronized 4x4 matrix cells for current mode
  const buildMatrix = (): MatrixCellSpec[][] => {
    const m: MatrixCellSpec[][] = Array.from({ length: 4 }, () =>
      Array.from({ length: 4 }, () => ({ val: 0 as 0 | 1 }))
    );
    // Base R = {<1,2>, <2,3>, <3,4>}
    m[0][1] = { val: 1 };
    m[1][2] = { val: 1 };
    m[2][3] = { val: 1 };

    if (mode === 'r') {
      m[0][0] = { val: 1, added: true, revealF: 636 };
      m[1][1] = { val: 1, added: true, revealF: 646 };
      m[2][2] = { val: 1, added: true, revealF: 656 };
      m[3][3] = { val: 1, added: true, revealF: 666 };
    } else if (mode === 's') {
      m[1][0] = { val: 1, added: true, revealF: 874 };
      m[2][1] = { val: 1, added: true, revealF: 888 };
      m[3][2] = { val: 1, added: true, revealF: 902 };
    } else if (mode === 't') {
      m[0][2] = { val: 1, added: true, revealF: 1236 };
      m[1][3] = { val: 1, added: true, revealF: 1250 };
      m[0][3] = { val: 1, added: true, revealF: 1264 };
    }
    return m;
  };

  const matrixTitleTex =
    mode === 'r'
      ? 'M_{r(R)}'
      : mode === 's'
      ? 'M_{s(R)}'
      : mode === 't'
      ? 'M_{t(R)}'
      : 'M_R';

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
        {/* Phase 0: Hero Intro */}
        {frame < 156 && (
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
            <div style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 700, color: LAB.accent, letterSpacing: '0.1em' }}>
              动作 01
            </div>
            <div style={{ marginTop: 18, fontFamily: FONT_SERIF, fontSize: 68, fontWeight: 700, color: LAB.ink }}>
              三大闭包补边法
            </div>
            <div style={{ marginTop: 18, fontFamily: FONT_SANS, fontSize: 30, color: LAB.muted }}>
              给有向图打「最省」的补丁
            </div>
            <div style={{ marginTop: 32 }}>
              <Tex math="r(R) \qquad s(R) \qquad t(R)" size={44} color={LAB.accent} />
            </div>
          </div>
        )}

        {/* Phase 1: Symbol translation <1, 2> = arrow 1 -> 2 */}
        {frame >= 150 && frame < 268 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 320,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 54,
              opacity: p1Op,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.gold, letterSpacing: '0.06em' }}>
              先翻译符号
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 48 }}>
              <Tex math="\langle 1,\, 2 \rangle" size={74} color={LAB.accent} />
              <Tex math="\Longleftrightarrow" size={44} color={LAB.muted} />
              <DirectedGraph
                surface="lab"
                frame={frame}
                width={310}
                height={110}
                nodeRadius={36}
                labelSize={38}
                enterStartF={162}
                nodes={[
                  { id: '1', x: 56, y: 55, labelTex: '1', tone: 'normal' },
                  { id: '2', x: 254, y: 55, labelTex: '2', tone: 'accent' },
                ]}
                edges={[
                  { from: '1', to: '2', tone: 'accent', drawStartF: 174, width: 4.2 },
                ]}
              />
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: LAB.ink }}>
              从 <span style={{ color: LAB.accent }}>1</span> 指向 <span style={{ color: LAB.accent }}>2</span> 的一条箭头
            </div>
          </div>
        )}

        {/* Phase 2: 4-Node Chain + Synchronized 4x4 Relation Matrix */}
        {frame >= 262 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 120,
              opacity: p2In,
              transform: `translateY(${lerp(16, 0, p2In).toFixed(1)}px)`,
            }}
          >
            {/* Dynamic Top Title Line */}
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                paddingBottom: 18,
                borderBottom: `1px solid ${LAB.rule}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: LAB.ink }}>
                  {mode === 'base'
                    ? '原关系'
                    : mode === 'r'
                    ? '自反闭包'
                    : mode === 's'
                    ? '对称闭包'
                    : '传递闭包'}
                </span>
                <Tex
                  math={
                    mode === 'base'
                      ? 'R = \\{\\langle 1,2\\rangle,\\ \\langle 2,3\\rangle,\\ \\langle 3,4\\rangle\\}'
                      : mode === 'r'
                      ? 'r(R) = R \\cup I_A'
                      : mode === 's'
                      ? 's(R) = R \\cup R^{-1}'
                      : 't(R) = R \\cup R^2 \\cup \\dots \\cup R^n'
                  }
                  size={mode === 'base' ? 30 : mode === 't' ? 34 : 38}
                  color={mode === 'base' ? LAB.muted : LAB.accent}
                />
              </div>

              {mode !== 'base' && (
                <span
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 28,
                    fontWeight: 700,
                    color: LAB.gold,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {mode === 'r' ? '口诀：照镜子' : mode === 's' ? '口诀：双行道' : '口诀：抄捷径'}
                </span>
              )}
            </div>

            {/* Upper Centerpiece: Spacious Horizontal 4-Node Directed Graph */}
            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}>
              <DirectedGraph
                surface="lab"
                frame={frame}
                width={928}
                height={330}
                nodes={chainNodes}
                edges={[...baseEdges, ...modeEdges]}
                nodeRadius={36}
                labelSize={38}
                enterStartF={268}
              />
            </div>

            {/* Bottom Split: Left Rule Ledger + Right 4x4 Synced Matrix */}
            <div
              style={{
                marginTop: 22,
                paddingTop: 28,
                borderTop: `1px solid ${LAB.rule}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 32,
              }}
            >
              {/* Left column: Concise Action + Added Pairs */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
                {mode === 'base' && (
                  <>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: LAB.ink }}>
                      4 点链 <Tex math="1 \to 2 \to 3 \to 4" size={34} color={LAB.gold} />
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.muted, lineHeight: 1.55 }}>
                      有向图每条箭头 <Tex math="\langle i,j\rangle" size={28} color={LAB.ink} />，对应右侧矩阵第{' '}
                      <Tex math="i" size={28} color={LAB.ink} /> 行第 <Tex math="j" size={28} color={LAB.ink} /> 列填{' '}
                      <Tex math="1" size={28} color={LAB.accent} />。
                    </div>
                  </>
                )}

                {mode === 'r' && (
                  <>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: LAB.ink }}>
                      每个点补 1 个自环
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>
                      矩阵表现：<span style={{ color: LAB.accent, fontWeight: 700 }}>主对角线全变 1</span>
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <Tex
                        math="+\ \langle 1,1\rangle,\ \langle 2,2\rangle,\ \langle 3,3\rangle,\ \langle 4,4\rangle"
                        size={26}
                        color={LAB.accent}
                      />
                    </div>
                  </>
                )}

                {mode === 's' && (
                  <>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: LAB.ink }}>
                      单箭头全补返程边
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>
                      矩阵表现：<span style={{ color: LAB.accent, fontWeight: 700 }}>沿对角线对称补 1</span>
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <Tex
                        math="+\ \langle 2,1\rangle,\ \langle 3,2\rangle,\ \langle 4,3\rangle"
                        size={30}
                        color={LAB.accent}
                      />
                    </div>
                  </>
                )}

                {mode === 't' && (
                  <>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: LAB.ink }}>
                      能多步到达 → 补直达边
                    </div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>
                      矩阵表现：<span style={{ color: LAB.accent, fontWeight: 700 }}>右上角 3 个 1 立刻补齐</span>
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <Tex
                        math="+\ \langle 1,3\rangle,\ \langle 2,4\rangle,\ \langle 1,4\rangle"
                        size={30}
                        color={LAB.accent}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Right column: Synchronized 4x4 Matrix */}
              {frame >= 388 && (
                <RelationMatrix4
                  surface="lab"
                  frame={frame}
                  titleTex={matrixTitleTex}
                  cells={buildMatrix()}
                  highlightDiagonal={mode === 'r' || mode === 's'}
                  enterStartF={390}
                />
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
 * SCENE 03 — CLOSURE PITFALL: 传递闭包 90% 会漏的坑（来回走补出自环！）
 * local 0..990f, Warm Paper
 * ============================================================================ */
export const Scene03ClosurePitfall: React.FC<Ep04SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.8, ry: -1.4, rz: 0 },
    { f: 185, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: 0.8, rz: 0 },
    { f: 440, scale: 1.04, x: 0, y: -8, rx: 2.6, ry: -0.8, rz: 0 },
    { f: 650, scale: 1.06, x: -4, y: -12, rx: 2.8, ry: 0.8, rz: 0 },
    { f: 845, scale: 1.02, x: 0, y: -8, rx: 2.0, ry: 0, rz: 0 },
    { f: 990, scale: 1.02, x: 0, y: -8, rx: 2.0, ry: 0, rz: 0 },
  ];

  const wrongOut = easeInOutCubic(prog(frame, 496, 16));
  const wrongOp = easeOutQuart(prog(frame, 384, 16)) * (1 - wrongOut);
  const stepIn = easeOutQuart(prog(frame, 510, 18));

  const showLoop1 = frame >= 640;
  const showLoop2 = frame >= 718;
  const dim3 = frame >= 790;

  const pitNodes: GraphNodeDef[] = [
    {
      id: '1',
      x: 228,
      y: 196,
      labelTex: '1',
      tone: showLoop1 ? 'accent' : 'normal',
      popStartF: showLoop1 ? 642 : undefined,
    },
    {
      id: '2',
      x: 512,
      y: 196,
      labelTex: '2',
      tone: showLoop2 ? 'accent' : 'normal',
      popStartF: showLoop2 ? 720 : undefined,
    },
    {
      id: '3',
      x: 760,
      y: 196,
      labelTex: '3',
      tone: dim3 ? 'muted' : 'normal',
    },
  ];

  const pitEdges: GraphEdgeDef[] = [
    { from: '1', to: '2', curve: -46, drawStartF: 266, tone: frame >= 520 && frame < 695 ? 'gold' : 'normal' },
    { from: '2', to: '1', curve: -46, drawStartF: 292, tone: frame >= 565 && frame < 785 ? 'gold' : 'normal' },
    ...(showLoop1
      ? [{ from: '1', to: '1', loopAngleDeg: -135, loopScale: 1.18, tone: 'accent' as const, drawStartF: 642, width: 4.4 }]
      : []),
    ...(showLoop2
      ? [{ from: '2', to: '2', loopAngleDeg: -45, loopScale: 1.18, tone: 'accent' as const, drawStartF: 720, width: 4.4 }]
      : []),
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
            top: 130,
          }}
        >
          {/* Header */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent, letterSpacing: '0.06em' }}>
            传递闭包 · 90% 会漏的坑
          </div>
          <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 58, fontWeight: 700, color: PAPER.ink }}>
            来回走，会补出自环！
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={520} frame={frame} startF={96} durF={20} />
          </div>

          {/* Given Set & Relation */}
          {frame >= 170 && (
            <div style={{ marginTop: 28, opacity: easeOutCubic(prog(frame, 173, 16)) }}>
              <Tex
                math="A = \{1,\, 2,\, 3\},\qquad R = \{\langle 1,2\rangle,\ \langle 2,1\rangle\}"
                size={36}
                color={PAPER.ink}
              />
            </div>
          )}

          {/* 3-node counterexample graph */}
          {frame >= 178 && (
            <div style={{ position: 'relative', marginTop: 14, width: 928, height: 320 }}>
              <DirectedGraph
                surface="paper"
                frame={frame}
                width={928}
                height={320}
                nodes={pitNodes}
                edges={pitEdges}
                nodeRadius={38}
                labelSize={40}
                enterStartF={182}
              />

              {/* Clean KaTeX callout labels directly above the two newly generated self-loops */}
              {showLoop1 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 88,
                    top: 38,
                    opacity: easeOutCubic(prog(frame, 646, 14)),
                    zIndex: 5,
                  }}
                >
                  <Tex math="\langle 1,1\rangle" size={32} color={PAPER.accent} />
                </div>
              )}
              {showLoop2 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 556,
                    top: 38,
                    opacity: easeOutCubic(prog(frame, 724, 14)),
                    zIndex: 5,
                  }}
                >
                  <Tex math="\langle 2,2\rangle" size={32} color={PAPER.accent} />
                </div>
              )}
              {frame >= 842 && (
                <HandOval
                  width={126}
                  height={56}
                  frame={frame}
                  startF={844}
                  durF={16}
                  color={PAPER.accent}
                  strokeWidth={3.6}
                  style={{ position: 'absolute', left: 72, top: 26, zIndex: 6 }}
                />
              )}
              {frame >= 856 && (
                <HandOval
                  width={126}
                  height={56}
                  frame={frame}
                  startF={858}
                  durF={16}
                  color={PAPER.accent}
                  strokeWidth={3.6}
                  style={{ position: 'absolute', left: 540, top: 26, zIndex: 6 }}
                />
              )}

              {/* Clean label strictly beneath isolated node 3 */}
              {dim3 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 660,
                    top: 252,
                    width: 200,
                    textAlign: 'center',
                    fontFamily: FONT_SANS,
                    fontSize: 26,
                    fontWeight: 600,
                    color: PAPER.soft,
                    opacity: easeOutCubic(prog(frame, 792, 14)),
                  }}
                >
                  孤立点 · 不动
                </div>
              )}
            </div>
          )}

          {/* Bottom Explanation Zone */}
          <div style={{ marginTop: 18, paddingTop: 26, borderTop: `1px solid ${PAPER.ruleStrong}` }}>
            {/* Phase A: Wrong Answer Strike */}
            {frame >= 382 && frame < 514 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 20,
                  opacity: wrongOp,
                }}
              >
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 18 }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700, color: PAPER.muted }}>
                    常见错解：
                  </span>
                  <Tex math="t(R) = \{\langle 1,2\rangle,\ \langle 2,1\rangle\}" size={38} color={PAPER.ink} />
                  <HandCross size={46} frame={frame} startF={446} durF={12} color={PAPER.accent} />
                  <HandStrike
                    width={520}
                    height={46}
                    frame={frame}
                    startF={438}
                    durF={14}
                    color={PAPER.accent}
                    strokeWidth={4.8}
                    style={{ left: 140, top: 2 }}
                  />
                </div>
                <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.accent }}>
                  只抄原样 2 个有序对 → 漏自环，直接扣光！
                </div>
              </div>
            )}

            {/* Phase B: Two-Step Walk + Exact 4-Pair Answer */}
            {frame >= 508 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 22, opacity: stepIn }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutCubic(prog(frame, 514, 16)),
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                    <Tex math="1 \longrightarrow 2 \longrightarrow 1" size={38} color={PAPER.ink} />
                    <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>
                      两步绕回自己
                    </span>
                  </div>
                  {frame >= 638 && (
                    <div style={{ opacity: easeOutCubic(prog(frame, 640, 14)) }}>
                      <Tex math="\Longrightarrow\ \text{必补}\ \langle 1,1\rangle" size={36} color={PAPER.accent} />
                    </div>
                  )}
                </div>

                {frame >= 690 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 694, 16)),
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                      <Tex math="2 \longrightarrow 1 \longrightarrow 2" size={38} color={PAPER.ink} />
                      <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>
                        两步绕回自己
                      </span>
                    </div>
                    <Tex math="\Longrightarrow\ \text{必补}\ \langle 2,2\rangle" size={36} color={PAPER.accent} />
                  </div>
                )}

                {frame >= 834 && (
                  <div
                    style={{
                      marginTop: 14,
                      paddingTop: 22,
                      borderTop: `1px solid ${PAPER.rule}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutQuart(prog(frame, 838, 16)),
                    }}
                  >
                    <div style={{ position: 'relative' }}>
                      <HighlightSweep
                        frame={frame}
                        startF={852}
                        durF={18}
                        style={{ left: -6, right: -6, bottom: 0, height: 22, zIndex: 0 }}
                      />
                      <span style={{ position: 'relative', zIndex: 1 }}>
                        <Tex
                          math="t(R) = \{\langle 1,2\rangle,\ \langle 2,1\rangle,\ \langle 1,1\rangle,\ \langle 2,2\rangle\}"
                          size={33}
                          color={PAPER.ink}
                        />
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: PAPER.accent }}>
                        共 4 个
                      </span>
                      <HandCheck size={38} frame={frame} startF={906} durF={12} color={PAPER.accent} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
