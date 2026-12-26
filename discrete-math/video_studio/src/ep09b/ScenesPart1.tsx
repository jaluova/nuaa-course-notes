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
  BonusEdgeDef,
  BonusHasseDiagram,
  BonusNodeDef,
} from './HasseBonusPrimitives';

export interface Ep09bSceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');
const PAPER_GOLD = '#A06A14';

/* ============================================================================
 * SCENE 01 — HOOK: 有顶有底 ≠ 是格！用人话翻译 lub / glb (0..660f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep09bSceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 4, y: 24, rx: 3.2, ry: -1.8, rz: -0.15 },
    { f: 145, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: 0.6, rz: 0 },
    { f: 210, scale: 1.01, x: 0, y: -4, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 495, scale: 1.03, x: 0, y: -12, rx: 2.4, ry: 0.8, rz: 0 },
    { f: 625, scale: 1.04, x: 0, y: -10, rx: 2.4, ry: 0, rz: 0 },
    { f: 660, scale: 1.3, x: 0, y: 20, rx: 4.5, ry: -1.6, rz: 0, ease: 'cushioned' },
  ];

  // Phase A (0..186): Myth bust — 有总顶 + 有总底 = 是格？错！
  const pAOut = easeInOutCubic(prog(frame, 172, 18));
  const pAOp = 1 - pAOut;

  // Phase B (188..660): Plain-language definition of lattice + core insight
  const pBIn = easeOutQuart(prog(frame, 188, 18));

  const titleIn = easeOutQuart(prog(frame, 0, 18));
  const mythIn = easeOutQuart(prog(frame, 66, 16));
  const wrongPop = anticipatePop(frame, 150, 14, {
    dipScale: 0.9,
    overshootScale: 1.12,
    crouchY: 3,
  });

  // Teaser ghost bowtie silhouette in Phase A
  const teaserNodes: BonusNodeDef[] = [
    { id: 'f', x: 120, y: 28, labelTex: 'f', tone: frame >= 86 ? 'gold' : 'normal' },
    { id: 'd', x: 54, y: 102, labelTex: 'd' },
    { id: 'e', x: 186, y: 102, labelTex: 'e' },
    { id: 'b', x: 54, y: 184, labelTex: 'b' },
    { id: 'c', x: 186, y: 184, labelTex: 'c' },
    { id: 'a', x: 120, y: 258, labelTex: 'a', tone: frame >= 106 ? 'gold' : 'normal' },
  ];
  const teaserEdges: BonusEdgeDef[] = [
    { from: 'a', to: 'b' },
    { from: 'a', to: 'c' },
    { from: 'b', to: 'd' },
    { from: 'b', to: 'e' },
    { from: 'c', to: 'd' },
    { from: 'c', to: 'e' },
    { from: 'd', to: 'f' },
    { from: 'e', to: 'f' },
  ];

  const row1In = easeOutQuart(prog(frame, 252, 18));
  const row2In = easeOutQuart(prog(frame, 366, 18));
  const punch1In = easeOutQuart(prog(frame, 492, 16));
  const punch2In = easeOutQuart(prog(frame, 558, 16));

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
        {/* Phase A: Title + Common Myth Struck Out */}
        {pAOp > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 168,
              opacity: pAOp,
              transform: `translateY(${(pAOut * -24).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                opacity: lerp(0.86, 1, titleIn),
                transform: `translateY(${lerp(16, 0, titleIn).toFixed(1)}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 68,
                  fontWeight: 700,
                  color: PAPER.ink,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.18,
                }}
              >
                哈斯图怎么一眼判「格」？
              </div>
              <div style={{ marginTop: 12 }}>
                <HandUnderline width={520} frame={frame} startF={18} durF={20} strokeWidth={5} />
              </div>
              <div
                style={{
                  marginTop: 22,
                  fontFamily: FONT_SANS,
                  fontSize: 28,
                  fontWeight: 500,
                  color: PAPER.muted,
                }}
              >
                专治：分不清上下界 · 看不懂蝴蝶结反例
              </div>
            </div>

            {/* Myth bust strip */}
            {frame >= 64 && (
              <div
                style={{
                  marginTop: 96,
                  paddingTop: 48,
                  borderTop: `1.5px solid ${PAPER.ruleStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 48,
                  opacity: mythIn,
                  transform: `translateY(${lerp(20, 0, mythIn).toFixed(1)}px)`,
                }}
              >
                <div style={{ flexShrink: 0 }}>
                  <BonusHasseDiagram
                    surface="paper"
                    frame={frame}
                    width={240}
                    height={286}
                    nodes={teaserNodes}
                    edges={teaserEdges}
                    nodeRadius={22}
                    labelSize={24}
                    enterStartF={68}
                  />
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: PAPER.muted }}>
                    最常见误区
                  </div>
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <div
                      style={{
                        fontFamily: FONT_SERIF,
                        fontSize: 46,
                        fontWeight: 700,
                        color: frame >= 150 ? PAPER.soft : PAPER.ink,
                        lineHeight: 1.32,
                      }}
                    >
                      有总顶 + 有总底
                      <br />
                      = 一定是格？
                    </div>
                    <HandStrike
                      width={460}
                      height={110}
                      frame={frame}
                      startF={150}
                      durF={14}
                      color={PAPER.accent}
                      strokeWidth={6}
                      style={{ top: 10, left: -10 }}
                    />
                  </div>

                  {frame >= 148 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        transform: `scale(${wrongPop.scale.toFixed(4)})`,
                        transformOrigin: '0% 50%',
                      }}
                    >
                      <HandCross size={52} frame={frame} startF={152} durF={10} color={PAPER.accent} strokeWidth={6} />
                      <span
                        style={{
                          fontFamily: FONT_SERIF,
                          fontSize: 52,
                          fontWeight: 700,
                          color: PAPER.accent,
                        }}
                      >
                        大错特错！
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase B: Plain-language Translation of Lattice + Core Insight */}
        {frame >= 186 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 164,
              opacity: pBIn,
              transform: `translateY(${lerp(20, 0, pBIn).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 60, fontWeight: 700, color: PAPER.ink }}>
              一句人话看懂「格」
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: FONT_SANS,
                fontSize: 30,
                color: PAPER.muted,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span>在哈斯图里，任意挑两个点</span>
              <Tex math="x,\, y" size={34} color={PAPER.ink} />
              <span>，必须同时满足：</span>
            </div>

            {/* Two clean horizontal rule rows */}
            <div style={{ marginTop: 62, display: 'flex', flexDirection: 'column', gap: 42 }}>
              {/* Row 1: Upper bound -> lub */}
              <div
                style={{
                  paddingBottom: 34,
                  borderBottom: `1.5px solid ${PAPER.ruleStrong}`,
                  opacity: row1In,
                  transform: `translateY(${lerp(18, 0, row1In).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                      ↑
                    </span>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: PAPER.ink }}>
                      往上找「共同上司」
                    </span>
                  </div>
                  <Tex math="\operatorname{lub}\{x, y\}" size={42} color={PAPER.accent} />
                </div>
                <div
                  style={{
                    marginTop: 18,
                    marginLeft: 44,
                    fontFamily: FONT_SANS,
                    fontSize: 30,
                    color: PAPER.muted,
                    lineHeight: 1.5,
                  }}
                >
                  所有上界里，必须有{' '}
                  <span style={{ position: 'relative', display: 'inline-block', padding: '0 6px' }}>
                    <HighlightSweep
                      frame={frame}
                      startF={308}
                      durF={16}
                      style={{ left: 0, right: 0, bottom: 2, height: 22, zIndex: 0 }}
                    />
                    <span style={{ position: 'relative', zIndex: 1, fontWeight: 700, color: PAPER.ink }}>
                      唯一最低
                    </span>
                  </span>{' '}
                  的那一个（最小上界）
                </div>
              </div>

              {/* Row 2: Lower bound -> glb */}
              <div
                style={{
                  paddingBottom: 34,
                  borderBottom: `1.5px solid ${PAPER.ruleStrong}`,
                  opacity: row2In,
                  transform: `translateY(${lerp(18, 0, row2In).toFixed(1)}px)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 700, color: PAPER_GOLD }}>
                      ↓
                    </span>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: PAPER.ink }}>
                      往下找「共同下属」
                    </span>
                  </div>
                  <Tex math="\operatorname{glb}\{x, y\}" size={42} color={PAPER_GOLD} />
                </div>
                <div
                  style={{
                    marginTop: 18,
                    marginLeft: 44,
                    fontFamily: FONT_SANS,
                    fontSize: 30,
                    color: PAPER.muted,
                    lineHeight: 1.5,
                  }}
                >
                  所有下界里，必须有{' '}
                  <span style={{ position: 'relative', display: 'inline-block', padding: '0 6px' }}>
                    <HighlightSweep
                      frame={frame}
                      startF={422}
                      durF={16}
                      style={{ left: 0, right: 0, bottom: 2, height: 22, zIndex: 0 }}
                    />
                    <span style={{ position: 'relative', zIndex: 1, fontWeight: 700, color: PAPER.ink }}>
                      唯一最高
                    </span>
                  </span>{' '}
                  的那一个（最大下界）
                </div>
              </div>
            </div>

            {/* Core takeaway */}
            {frame >= 490 && (
              <div style={{ marginTop: 72 }}>
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 32,
                    color: PAPER.muted,
                    opacity: punch1In,
                    transform: `translateY(${lerp(14, 0, punch1In).toFixed(1)}px)`,
                  }}
                >
                  卡死人的，从来不是「有没有界」
                </div>
                {frame >= 554 && (
                  <div
                    style={{
                      marginTop: 18,
                      opacity: punch2In,
                      transform: `translateY(${lerp(16, 0, punch2In).toFixed(1)}px)`,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: FONT_SERIF,
                        fontSize: 52,
                        fontWeight: 700,
                        color: PAPER.ink,
                        lineHeight: 1.24,
                      }}
                    >
                      而是最紧的那个界，
                      <span style={{ color: PAPER.accent }}>是不是唯一！</span>
                    </div>
                    <div style={{ marginTop: 10, marginLeft: 444 }}>
                      <HandUnderline width={300} frame={frame} startF={580} durF={18} color={PAPER.accent} strokeWidth={5.2} />
                    </div>
                  </div>
                )}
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
 * SCENE 02 — TWO STEPS: 慢动作两步法（4 点菱形彻底看懂 lub / glb）
 * local 0..1040f, Obsidian Lab
 * ============================================================================ */
export const Scene02TwoSteps: React.FC<Ep09bSceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.09, x: 0, y: 22, rx: 3.4, ry: -1.8, rz: 0 },
    { f: 110, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 345, scale: 1.04, x: 0, y: -12, rx: 2.6, ry: 1.0, rz: 0 },
    { f: 655, scale: 1.04, x: 0, y: 6, rx: 2.6, ry: -1.0, rz: 0 },
    { f: 815, scale: 1.01, x: 0, y: -4, rx: 2.0, ry: 0.4, rz: 0 },
    { f: 1005, scale: 1.01, x: 0, y: -4, rx: 2.0, ry: 0, rz: 0 },
    { f: 1040, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase flags synced to timeline
  const showRule = frame >= 94 && frame < 250;
  const inLub = frame >= 250 && frame < 652;
  const lubStep1 = frame >= 345 && frame < 652;
  const lubStep2 = frame >= 535 && frame < 652;
  const inGlb = frame >= 652 && frame < 803;
  const inTip = frame >= 803;
  const tipComparable = frame >= 812 && frame < 925;
  const tipIncomparable = frame >= 925;

  const dTone = lubStep2
    ? 'accent'
    : lubStep1
    ? 'gold'
    : 'normal';
  const aTone = inGlb
    ? 'gold'
    : tipComparable
    ? 'gold'
    : 'normal';
  const bTone =
    inLub || inGlb || tipIncomparable
      ? 'accent'
      : tipComparable
      ? 'gold'
      : 'normal';
  const cTone = inLub || inGlb || tipIncomparable ? 'accent' : 'normal';

  const nodes: BonusNodeDef[] = [
    {
      id: 'd',
      x: 280,
      y: 52,
      labelTex: 'd',
      tone: dTone,
      popStartF: lubStep2 ? 545 : lubStep1 ? 445 : undefined,
      sideNote: lubStep2 ? '唯一最低 = lub' : lubStep1 ? '共同上界 {d}' : undefined,
      sideAlign: 'right',
      sideColor: lubStep2 ? LAB.accent : LAB.gold,
      sideRevealF: lubStep2 ? 550 : 448,
    },
    {
      id: 'b',
      x: 112,
      y: 196,
      labelTex: 'b',
      tone: bTone,
      popStartF: inLub ? 260 : tipIncomparable ? 930 : undefined,
    },
    {
      id: 'c',
      x: 448,
      y: 196,
      labelTex: 'c',
      tone: cTone,
      popStartF: inLub ? 268 : tipIncomparable ? 938 : undefined,
    },
    {
      id: 'a',
      x: 280,
      y: 340,
      labelTex: 'a',
      tone: aTone,
      popStartF: inGlb ? 698 : tipComparable ? 820 : undefined,
      sideNote: inGlb ? '唯一最高 = glb' : undefined,
      sideAlign: 'right',
      sideColor: LAB.gold,
      sideRevealF: 702,
    },
  ];

  const edges: BonusEdgeDef[] = [
    {
      from: 'a',
      to: 'b',
      drawStartF: 18,
      tone: inGlb ? 'gold' : showRule || tipComparable ? 'gold' : 'normal',
      highlightStartF: inGlb ? 660 : tipComparable ? 815 : 102,
      arrowDir: inGlb ? 'down' : showRule || tipComparable ? 'up' : 'none',
      arrowStartF: inGlb ? 662 : tipComparable ? 818 : 106,
    },
    {
      from: 'a',
      to: 'c',
      drawStartF: 26,
      tone: inGlb ? 'gold' : showRule ? 'gold' : 'normal',
      highlightStartF: inGlb ? 668 : 112,
      arrowDir: inGlb ? 'down' : showRule ? 'up' : 'none',
      arrowStartF: inGlb ? 670 : 116,
    },
    {
      from: 'b',
      to: 'd',
      drawStartF: 34,
      tone: lubStep2 ? 'accent' : lubStep1 || showRule ? 'gold' : 'normal',
      highlightStartF: lubStep2 ? 538 : lubStep1 ? 350 : 122,
      arrowDir: lubStep1 || showRule ? 'up' : 'none',
      arrowStartF: lubStep1 ? 352 : 126,
    },
    {
      from: 'c',
      to: 'd',
      drawStartF: 42,
      tone: lubStep2 ? 'accent' : lubStep1 || showRule ? 'gold' : 'normal',
      highlightStartF: lubStep2 ? 544 : lubStep1 ? 364 : 132,
      arrowDir: lubStep1 || showRule ? 'up' : 'none',
      arrowStartF: lubStep1 ? 366 : 136,
    },
  ];

  const phaseCaption =
    frame < 250
      ? '看图规矩 · 边默认从下往上指'
      : frame < 652
      ? '两步找最小上界'
      : frame < 803
      ? '对称两步找最大下界'
      : '考场省时技巧';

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
            top: 126,
          }}
        >
          {/* Editorial Title */}
          <div style={{ fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: LAB.ink }}>
            慢放两步法 · 4 点菱形
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: FONT_SANS,
              fontSize: 28,
              fontWeight: 500,
              color: frame >= 250 && frame < 652 ? LAB.gold : LAB.muted,
            }}
          >
            {phaseCaption}
          </div>

          {/* Persistent Centerpiece 4-Point Diamond */}
          <div style={{ marginTop: 36, display: 'flex', justifyContent: 'center' }}>
            <div style={{ position: 'relative', width: 560, height: 392 }}>
              <BonusHasseDiagram
                surface="lab"
                frame={frame}
                width={560}
                height={392}
                nodes={nodes}
                edges={edges}
                nodeRadius={36}
                labelSize={38}
                enterStartF={10}
              />

              {/* Dashed incomparable pair callout between b and c in Beat 4 */}
              {tipIncomparable && (
                <svg
                  width={560}
                  height={392}
                  viewBox="0 0 560 392"
                  style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}
                >
                  <line
                    x1={164}
                    y1={196}
                    x2={396}
                    y2={196}
                    stroke={LAB.accent}
                    strokeWidth={3.2}
                    strokeDasharray="10 8"
                    opacity={easeOutCubic(prog(frame, 930, 14))}
                  />
                </svg>
              )}
              {tipIncomparable && (
                <div
                  style={{
                    position: 'absolute',
                    left: 196,
                    top: 158,
                    width: 168,
                    textAlign: 'center',
                    fontFamily: FONT_SANS,
                    fontSize: 24,
                    fontWeight: 700,
                    color: LAB.accent,
                    opacity: easeOutCubic(prog(frame, 936, 14)),
                    zIndex: 5,
                  }}
                >
                  并排不可比！
                </div>
              )}
            </div>
          </div>

          {/* Dynamic Lower Readout Panel (y ≈ 640..1120) */}
          <div style={{ marginTop: 34, minHeight: 400 }}>
            {/* Beat 1: Hasse Direction Rule */}
            {frame >= 94 && frame < 252 && (
              <div
                style={{
                  paddingTop: 28,
                  borderTop: `1px solid ${LAB.ruleStrong}`,
                  opacity: easeOutQuart(prog(frame, 96, 16)) * (1 - easeInOutCubic(prog(frame, 236, 14))),
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 22,
                }}
              >
                <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: LAB.ink }}>
                  边默认 <span style={{ color: LAB.gold }}>从下往上指</span>，顺线往上走就更大
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
                  <Tex math="a \prec b \prec d" size={40} color={LAB.gold} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.muted }}>
                    （从下面能一路爬上去的点，就是它的上界）
                  </span>
                </div>
              </div>
            )}

            {/* Beat 2 & 3: Two-Step lub + Symmetric glb */}
            {frame >= 252 && frame < 806 && (
              <div
                style={{
                  paddingTop: 26,
                  borderTop: `1px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 24,
                  opacity: easeOutQuart(prog(frame, 254, 16)) * (1 - easeInOutCubic(prog(frame, 790, 14))),
                }}
              >
                {/* Step 1: Climb up for common upper bounds */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 20,
                    borderBottom: `1px solid ${LAB.rule}`,
                    opacity: frame >= 340 ? easeOutCubic(prog(frame, 342, 16)) : 0.42,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.gold }}>
                      STEP 1
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 29, color: LAB.ink }}>
                      从 <Tex math="b, c" size={32} color={LAB.accent} /> 顺线往上爬，共同上界：
                    </span>
                  </div>
                  <Tex math="\{d\}" size={40} color={LAB.gold} />
                </div>

                {/* Step 2: Unique lowest -> lub */}
                {frame >= 530 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingBottom: 20,
                      borderBottom: `1px solid ${LAB.rule}`,
                      opacity: easeOutCubic(prog(frame, 534, 16)),
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.accent }}>
                        STEP 2
                      </span>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 29, color: LAB.ink }}>
                        金色点里找唯一最低：
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Tex math="\operatorname{lub}\{b, c\} = d" size={40} color={LAB.accent} />
                      <HandCheck size={36} frame={frame} startF={585} durF={12} color={LAB.accent} />
                    </div>
                  </div>
                )}

                {/* Symmetric glb */}
                {frame >= 654 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutQuart(prog(frame, 658, 16)),
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.gold }}>
                        对称 ↓
                      </span>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 29, color: LAB.ink }}>
                        共同下界 <Tex math="\{a\}" size={32} color={LAB.gold} />，唯一最高：
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Tex math="\operatorname{glb}\{b, c\} = a" size={40} color={LAB.gold} />
                      <HandCheck size={36} frame={frame} startF={748} durF={12} color={LAB.gold} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Beat 4: Exam Time-Saving Tip */}
            {inTip && (
              <div
                style={{
                  paddingTop: 28,
                  borderTop: `1.5px solid ${LAB.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 24,
                  opacity: easeOutQuart(prog(frame, 806, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 28, color: LAB.muted }}>
                    顺线可比点（如 <Tex math="a \prec b" size={30} color={LAB.gold} />）直接跳过：
                  </span>
                  <Tex math="\operatorname{lub}=b,\ \operatorname{glb}=a" size={32} color={LAB.muted} />
                </div>

                {tipIncomparable && (
                  <div style={{ opacity: easeOutQuart(prog(frame, 926, 14)) }}>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 44, fontWeight: 700, color: LAB.ink, lineHeight: 1.3 }}>
                      考场省时铁律：只盯{' '}
                      <span style={{ color: LAB.accent }}>左右并排的不可比点对！</span>
                    </div>
                    <div style={{ marginTop: 10, marginLeft: 332 }}>
                      <HandUnderline width={430} frame={frame} startF={948} durF={18} color={LAB.accent} strokeWidth={4.8} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — TWO KNIVES: 第一刀 1 秒淘汰 + 第二刀慢放拆透 6 点蝴蝶结反例
 * local 0..1570f, Warm Paper
 * ============================================================================ */
export const Scene03TwoKnives: React.FC<Ep09bSceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 20, rx: 2.8, ry: -1.4, rz: 0 },
    { f: 250, scale: 1.02, x: 0, y: 4, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 470, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 740, scale: 1.03, x: 0, y: -6, rx: 2.2, ry: 0.6, rz: 0 },
    { f: 1015, scale: 1.06, x: 0, y: 12, rx: 2.6, ry: -0.8, rz: 0 },
    { f: 1185, scale: 1.03, x: 0, y: -6, rx: 2.2, ry: 0.6, rz: 0 },
    { f: 1475, scale: 1.01, x: 0, y: -12, rx: 1.8, ry: 0, rz: 0 },
    { f: 1545, scale: 1.02, x: 0, y: -12, rx: 2.0, ry: 0, rz: 0 },
    { f: 1570, scale: 1.24, x: 0, y: 18, rx: 4.0, ry: -1.4, rz: 0, ease: 'cushioned' },
  ];

  // Phase 1 (0..464): First Knife — 4-point double-top
  const p1Out = easeInOutCubic(prog(frame, 446, 18));
  const p1Op = 1 - p1Out;

  // Phase 2 (464..1570): Second Knife — 6-point Bowtie deep slow-mo
  const p2In = easeOutQuart(prog(frame, 464, 18));

  // Double-top 4-point poset (a->b, a->c, b->d)
  const dtHL = frame >= 252;
  const dtNodes: BonusNodeDef[] = [
    {
      id: 'd',
      x: 156,
      y: 52,
      labelTex: 'd',
      tone: dtHL ? 'accent' : 'normal',
      popStartF: dtHL ? 256 : undefined,
      sideNote: dtHL ? '顶 1' : undefined,
      sideAlign: 'left',
      sideColor: PAPER.accent,
      sideRevealF: 266,
    },
    {
      id: 'c',
      x: 364,
      y: 124,
      labelTex: 'c',
      tone: dtHL ? 'accent' : 'normal',
      popStartF: dtHL ? 264 : undefined,
      sideNote: dtHL ? '顶 2' : undefined,
      sideAlign: 'right',
      sideColor: PAPER.accent,
      sideRevealF: 274,
    },
    { id: 'b', x: 156, y: 204, labelTex: 'b' },
    { id: 'a', x: 260, y: 328, labelTex: 'a' },
  ];
  const dtEdges: BonusEdgeDef[] = [
    { from: 'a', to: 'b', drawStartF: 100 },
    { from: 'a', to: 'c', drawStartF: 108 },
    { from: 'b', to: 'd', drawStartF: 116 },
  ];

  // 6-point Bowtie phase states
  const introTopBottom = frame >= 536 && frame < 734;
  const showCrossHint = frame >= 624 && frame < 734;
  const view1 = frame >= 734 && frame < 1175;        // Perspective 1: bottom-up for {b,c}
  const view1Arrows = frame >= 785 && frame < 1175;
  const view1Conflict = frame >= 1006 && frame < 1175;
  const view2 = frame >= 1175 && frame < 1474;       // Perspective 2: dual top-down for {d,e}
  const view2Arrows = frame >= 1215 && frame < 1474;
  const view2Conflict = frame >= 1330 && frame < 1474;
  const showTemplate = frame >= 1474;

  const btNodes: BonusNodeDef[] = [
    {
      id: 'f',
      x: 310,
      y: 40,
      labelTex: 'f',
      tone:
        introTopBottom || (view1 && frame >= 910) || showTemplate
          ? 'gold'
          : view2
          ? 'muted'
          : 'normal',
      popStartF: introTopBottom ? 542 : view1 && frame >= 910 ? 912 : undefined,
      sideNote: introTopBottom ? '总顶 f' : undefined,
      sideAlign: 'right',
      sideColor: PAPER_GOLD,
      sideRevealF: 544,
    },
    {
      id: 'd',
      x: 170,
      y: 152,
      labelTex: 'd',
      tone:
        view1Conflict || showTemplate
          ? 'accent'
          : view1 && frame >= 862
          ? 'gold'
          : view2
          ? 'accent'
          : 'normal',
      popStartF: view1Conflict ? 1012 : view1 && frame >= 862 ? 865 : view2 ? 1180 : undefined,
    },
    {
      id: 'e',
      x: 450,
      y: 152,
      labelTex: 'e',
      tone:
        view1Conflict || showTemplate
          ? 'accent'
          : view1 && frame >= 874
          ? 'gold'
          : view2
          ? 'accent'
          : 'normal',
      popStartF: view1Conflict ? 1020 : view1 && frame >= 874 ? 876 : view2 ? 1188 : undefined,
    },
    {
      id: 'b',
      x: 170,
      y: 288,
      labelTex: 'b',
      tone:
        view1 || showTemplate
          ? 'accent'
          : view2Conflict
          ? 'accent'
          : view2 && frame >= 1272
          ? 'gold'
          : 'normal',
      popStartF: view1 ? 740 : view2Conflict ? 1335 : view2 && frame >= 1272 ? 1274 : undefined,
    },
    {
      id: 'c',
      x: 450,
      y: 288,
      labelTex: 'c',
      tone:
        view1 || showTemplate
          ? 'accent'
          : view2Conflict
          ? 'accent'
          : view2 && frame >= 1284
          ? 'gold'
          : 'normal',
      popStartF: view1 ? 748 : view2Conflict ? 1343 : view2 && frame >= 1284 ? 1286 : undefined,
    },
    {
      id: 'a',
      x: 310,
      y: 396,
      labelTex: 'a',
      tone:
        introTopBottom || (view2 && frame >= 1296)
          ? 'gold'
          : view1 || showTemplate
          ? 'muted'
          : 'normal',
      popStartF: introTopBottom ? 574 : view2 && frame >= 1296 ? 1298 : undefined,
      sideNote: introTopBottom ? '总底 a' : undefined,
      sideAlign: 'right',
      sideColor: PAPER_GOLD,
      sideRevealF: 576,
    },
  ];

  const btEdges: BonusEdgeDef[] = [
    {
      from: 'a',
      to: 'b',
      tone: view2Arrows ? 'gold' : view1 || showTemplate ? 'muted' : 'normal',
      highlightStartF: 1265,
      arrowDir: view2Arrows ? 'down' : 'none',
      arrowStartF: 1268,
    },
    {
      from: 'a',
      to: 'c',
      tone: view2Arrows ? 'gold' : view1 || showTemplate ? 'muted' : 'normal',
      highlightStartF: 1275,
      arrowDir: view2Arrows ? 'down' : 'none',
      arrowStartF: 1278,
    },
    {
      from: 'b',
      to: 'd',
      tone: showCrossHint ? 'accent' : view1Arrows || showTemplate ? 'gold' : view2Arrows ? 'gold' : 'normal',
      highlightStartF: showCrossHint ? 626 : view2Arrows ? 1215 : 785,
      arrowDir: view1Arrows ? 'up' : view2Arrows ? 'down' : 'none',
      arrowStartF: view2Arrows ? 1218 : 788,
    },
    {
      from: 'b',
      to: 'e',
      tone: showCrossHint ? 'accent' : view1Arrows || showTemplate ? 'gold' : view2Arrows ? 'gold' : 'normal',
      highlightStartF: showCrossHint ? 634 : view2Arrows ? 1227 : 805,
      arrowDir: view1Arrows ? 'up' : view2Arrows ? 'down' : 'none',
      arrowStartF: view2Arrows ? 1230 : 808,
    },
    {
      from: 'c',
      to: 'd',
      tone: showCrossHint ? 'accent' : view1Arrows || showTemplate ? 'gold' : view2Arrows ? 'gold' : 'normal',
      highlightStartF: showCrossHint ? 642 : view2Arrows ? 1239 : 825,
      arrowDir: view1Arrows ? 'up' : view2Arrows ? 'down' : 'none',
      arrowStartF: view2Arrows ? 1242 : 828,
    },
    {
      from: 'c',
      to: 'e',
      tone: showCrossHint ? 'accent' : view1Arrows || showTemplate ? 'gold' : view2Arrows ? 'gold' : 'normal',
      highlightStartF: showCrossHint ? 650 : view2Arrows ? 1251 : 845,
      arrowDir: view1Arrows ? 'up' : view2Arrows ? 'down' : 'none',
      arrowStartF: view2Arrows ? 1254 : 848,
    },
    {
      from: 'd',
      to: 'f',
      tone: view1Arrows || showTemplate ? 'gold' : view2 ? 'muted' : 'normal',
      highlightStartF: 886,
      arrowDir: view1Arrows ? 'up' : 'none',
      arrowStartF: 888,
    },
    {
      from: 'e',
      to: 'f',
      tone: view1Arrows || showTemplate ? 'gold' : view2 ? 'muted' : 'normal',
      highlightStartF: 902,
      arrowDir: view1Arrows ? 'up' : 'none',
      arrowStartF: 904,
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
        {/* Phase 1: First Knife — 1-Second Elimination (Missing Top or Bottom) */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 138,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -22).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
              第一刀 · 1 秒淘汰
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: PAPER.ink }}>
              缺唯一顶或唯一底 → 直接非格
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={420} frame={frame} startF={90} durF={20} color={PAPER.accent} />
            </div>

            {/* 4-point double-top diagram */}
            <div style={{ marginTop: 48, display: 'flex', justifyContent: 'center' }}>
              <div style={{ position: 'relative', width: 520, height: 380 }}>
                <BonusHasseDiagram
                  surface="paper"
                  frame={frame}
                  width={520}
                  height={380}
                  nodes={dtNodes}
                  edges={dtEdges}
                  nodeRadius={34}
                  labelSize={36}
                  enterStartF={82}
                />
                {dtHL && (
                  <svg
                    width={520}
                    height={380}
                    viewBox="0 0 520 380"
                    style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}
                  >
                    <path
                      d="M 192 42 Q 275 18 338 96"
                      fill="none"
                      stroke={PAPER.accent}
                      strokeWidth={3.2}
                      strokeDasharray="8 7"
                      opacity={easeOutCubic(prog(frame, 290, 14))}
                    />
                  </svg>
                )}
                {frame >= 295 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 224,
                      top: 14,
                      fontFamily: FONT_SANS,
                      fontSize: 24,
                      fontWeight: 700,
                      color: PAPER.accent,
                      opacity: easeOutCubic(prog(frame, 296, 12)),
                      zIndex: 5,
                    }}
                  >
                    未封口 ?
                  </div>
                )}
              </div>
            </div>

            {/* Elimination Verdict */}
            {frame >= 364 && (
              <div
                style={{
                  marginTop: 44,
                  paddingTop: 28,
                  borderTop: `1.5px solid ${PAPER.ruleStrong}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 20,
                  opacity: easeOutQuart(prog(frame, 366, 14)),
                }}
              >
                <Tex
                  math="\{c, d\}\ \text{无共同上界} \implies \operatorname{lub}\{c, d\}\ \text{不存在}"
                  size={36}
                  color={PAPER.ink}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.accent }}>
                    1 秒出局 · 非格
                  </span>
                  <HandCross size={52} frame={frame} startF={408} durF={12} color={PAPER.accent} strokeWidth={5.6} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Second Knife — 6-Point Bowtie Counterexample Slow-Mo */}
        {frame >= 462 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 120,
              opacity: p2In,
              transform: `translateY(${lerp(18, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                第二刀 · 必考头号陷阱
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 25, fontWeight: 600, color: PAPER.muted }}>
                {view1
                  ? '视角一：从下往上查 {b, c}'
                  : view2
                  ? '视角二（对偶）：从上往下查 {d, e}'
                  : showTemplate
                  ? '考场满分写法'
                  : '6 点蝴蝶结反例'}
              </span>
            </div>

            <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
              有总顶 <Tex math="f" size={48} color={PAPER_GOLD} /> 有总底{' '}
              <Tex math="a" size={48} color={PAPER_GOLD} />，仍是假格！
            </div>

            {/* Centerpiece 6-Point Bowtie Diagram */}
            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}>
              <div style={{ position: 'relative', width: 620, height: 436 }}>
                <BonusHasseDiagram
                  surface="paper"
                  frame={frame}
                  width={620}
                  height={436}
                  nodes={btNodes}
                  edges={btEdges}
                  nodeRadius={32}
                  labelSize={34}
                  enterStartF={468}
                />

                {/* Hollow center callout during intro ("中间藏着蝴蝶结交叉") */}
                {showCrossHint && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 289,
                      top: 199,
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      border: `3px dashed ${PAPER.accent}`,
                      backgroundColor: 'rgba(244, 241, 234, 0.88)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: FONT_MONO,
                      fontSize: 20,
                      fontWeight: 700,
                      color: PAPER.accent,
                      opacity: easeOutCubic(prog(frame, 636, 14)),
                      zIndex: 5,
                    }}
                  >
                    无
                  </div>
                )}

                {/* Perspective 1 Conflict: HandOval around competing d & e */}
                {(view1Conflict || showTemplate) && (
                  <>
                    <HandOval
                      width={392}
                      height={102}
                      frame={frame}
                      startF={1012}
                      durF={18}
                      color={PAPER.accent}
                      strokeWidth={4.6}
                      style={{ position: 'absolute', left: 114, top: 101, zIndex: 5 }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        left: 205,
                        top: 138,
                        width: 210,
                        textAlign: 'center',
                        whiteSpace: 'nowrap',
                        fontFamily: FONT_SANS,
                        fontSize: 22,
                        fontWeight: 700,
                        color: PAPER.accent,
                        opacity: easeOutCubic(prog(frame, 1034, 14)),
                        zIndex: 6,
                      }}
                    >
                      不可比 · 无连线
                    </div>
                  </>
                )}

                {/* Perspective 2 Conflict: HandOval around competing b & c */}
                {view2Conflict && (
                  <>
                    <HandOval
                      width={392}
                      height={102}
                      frame={frame}
                      startF={1335}
                      durF={18}
                      color={PAPER.accent}
                      strokeWidth={4.6}
                      style={{ position: 'absolute', left: 114, top: 237, zIndex: 5 }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        left: 205,
                        top: 274,
                        width: 210,
                        textAlign: 'center',
                        whiteSpace: 'nowrap',
                        fontFamily: FONT_SANS,
                        fontSize: 22,
                        fontWeight: 700,
                        color: PAPER.accent,
                        opacity: easeOutCubic(prog(frame, 1354, 14)),
                        zIndex: 6,
                      }}
                    >
                      不可比 · 无连线
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Live Deduction Readout (y ≈ 678..850) */}
            <div
              style={{
                marginTop: 18,
                paddingTop: 20,
                borderTop: `1.5px solid ${PAPER.ruleStrong}`,
                minHeight: 152,
              }}
            >
              {/* Intro hint before Perspective 1 */}
              {frame < 734 && (
                <div
                  style={{
                    fontFamily: FONT_SANS,
                    fontSize: 30,
                    color: PAPER.muted,
                    textAlign: 'center',
                    marginTop: 22,
                    opacity: easeOutCubic(prog(frame, 550, 16)),
                  }}
                >
                  顶底看似封得严严实实，但中间 <span style={{ color: PAPER.accent, fontWeight: 700 }}>交叉处没有交点</span>！
                </div>
              )}

              {/* Perspective 1 Readout */}
              {view1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 864, 16)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 29, color: PAPER.muted }}>
                      <Tex math="\{b, c\}" size={34} color={PAPER.accent} /> 的全部共同上界：
                    </span>
                    <Tex math="\{d,\, e,\, f\}" size={40} color={PAPER_GOLD} />
                  </div>

                  {frame >= 1018 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutQuart(prog(frame, 1022, 16)),
                      }}
                    >
                      <Tex
                        math="d,\, e\ \text{不可比} \implies \operatorname{lub}\{b, c\}\ \text{不存在}"
                        size={34}
                        color={PAPER.accent}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                          非格
                        </span>
                        <HandCross size={40} frame={frame} startF={1108} durF={12} color={PAPER.accent} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Perspective 2 Dual Readout */}
              {view2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 1264, 16)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 29, color: PAPER.muted }}>
                      对偶查 <Tex math="\{d, e\}" size={34} color={PAPER.accent} /> 的全部下界：
                    </span>
                    <Tex math="\{a,\, b,\, c\}" size={40} color={PAPER_GOLD} />
                  </div>

                  {frame >= 1340 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutQuart(prog(frame, 1344, 16)),
                      }}
                    >
                      <Tex
                        math="b,\, c\ \text{不可比} \implies \operatorname{glb}\{d, e\}\ \text{不存在}"
                        size={34}
                        color={PAPER.accent}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                          非格
                        </span>
                        <HandCross size={40} frame={frame} startF={1418} durF={12} color={PAPER.accent} />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Exam Full-Score One-Line Template (1474..1570) */}
              {showTemplate && (
                <div
                  style={{
                    opacity: easeOutQuart(prog(frame, 1476, 16)),
                    transform: `translateY(${lerp(12, 0, easeOutQuart(prog(frame, 1476, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                    考场满分一句模板（直接照抄）
                  </div>
                  <div
                    style={{
                      marginTop: 14,
                      padding: '18px 20px',
                      borderLeft: `6px solid ${PAPER.accent}`,
                      backgroundColor: 'rgba(255, 255, 255, 0.62)',
                      fontFamily: FONT_SERIF,
                      fontSize: 28,
                      fontWeight: 700,
                      color: PAPER.ink,
                      lineHeight: 1.5,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Tex math="\{b, c\}" size={29} color={PAPER.ink} /> 的上界为{' '}
                    <Tex math="\{d, e, f\}" size={29} color={PAPER_GOLD} />，因{' '}
                    <Tex math="d, e" size={29} color={PAPER.accent} /> 不可比，无{' '}
                    <Tex math="\operatorname{lub}\{b, c\}" size={29} color={PAPER.accent} />，故非格。
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <HandUnderline width={860} frame={frame} startF={1492} durF={20} color={PAPER.accent} strokeWidth={4.5} />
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
