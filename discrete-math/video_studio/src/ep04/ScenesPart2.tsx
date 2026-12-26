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
  DirectedGraph,
  GraphEdgeDef,
  GraphNodeDef,
} from './RelationPrimitives';
import { Ep04SceneProps } from './ScenesPart1';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — HASSE DRAW: 整除偏序集 <S_12, |> 与哈斯图 3 步瘦身
 * local 0..1240f, Warm Paper
 * ============================================================================ */
export const Scene04HasseDraw: React.FC<Ep04SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.8, ry: -1.4, rz: 0 },
    { f: 180, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: 0.6, rz: 0 },
    { f: 540, scale: 1.03, x: 0, y: -4, rx: 2.4, ry: -0.8, rz: 0 },
    { f: 850, scale: 1.02, x: 0, y: -6, rx: 2.2, ry: 0.6, rz: 0 },
    { f: 1185, scale: 1.02, x: 0, y: -6, rx: 2.0, ry: 0, rz: 0 },
    { f: 1240, scale: 1.24, x: 0, y: 20, rx: 4.0, ry: -1.4, rz: 0, ease: 'cushioned' },
  ];

  // Clean 4-layer 6-node S_12 coordinates inside 720x470 canvas
  const hlBypass124 = frame >= 624 && frame < 775;
  const s12Nodes: GraphNodeDef[] = [
    {
      id: '12',
      x: 360,
      y: 56,
      labelTex: '12',
      tone: frame >= 1145 ? 'accent' : 'normal',
      popStartF: frame >= 1145 ? 1145 : undefined,
      sideNote: frame >= 1145 ? '顶层 · 12' : undefined,
      sideAlign: 'right',
      sideColor: PAPER.accent,
      sideRevealF: 1148,
    },
    {
      id: '4',
      x: 210,
      y: 170,
      labelTex: '4',
      tone: hlBypass124 ? 'gold' : frame >= 1090 && frame < 1145 ? 'accent' : 'normal',
    },
    {
      id: '6',
      x: 510,
      y: 170,
      labelTex: '6',
      tone: frame >= 1090 && frame < 1145 ? 'accent' : 'normal',
      sideNote: frame >= 1090 ? '三层 · 4, 6' : undefined,
      sideAlign: 'right',
      sideColor: PAPER.muted,
      sideRevealF: 1094,
    },
    {
      id: '2',
      x: 210,
      y: 298,
      labelTex: '2',
      tone: hlBypass124 ? 'gold' : frame >= 1020 && frame < 1090 ? 'accent' : 'normal',
    },
    {
      id: '3',
      x: 510,
      y: 298,
      labelTex: '3',
      tone: frame >= 1020 && frame < 1090 ? 'accent' : 'normal',
      sideNote: frame >= 1020 ? '二层 · 2, 3' : undefined,
      sideAlign: 'right',
      sideColor: PAPER.muted,
      sideRevealF: 1024,
    },
    {
      id: '1',
      x: 360,
      y: 412,
      labelTex: '1',
      tone: hlBypass124 ? 'gold' : frame >= 956 && frame < 1020 ? 'accent' : 'normal',
      popStartF: frame >= 956 ? 956 : undefined,
      sideNote: frame >= 956 ? '底层 · 1' : undefined,
      sideAlign: 'right',
      sideColor: PAPER.accent,
      sideRevealF: 960,
    },
  ];

  // 7 cover edges (stay forever; arrowheads vanish at Step 3 f=854)
  const coverEdges: GraphEdgeDef[] = [
    { from: '1', to: '2', drawStartF: 318, hideArrowStartF: 854, tone: hlBypass124 ? 'gold' : 'normal', highlightStartF: 626 },
    { from: '1', to: '3', drawStartF: 326, hideArrowStartF: 854, tone: 'normal' },
    { from: '2', to: '4', drawStartF: 334, hideArrowStartF: 854, tone: hlBypass124 ? 'gold' : 'normal', highlightStartF: 626 },
    { from: '2', to: '6', drawStartF: 342, hideArrowStartF: 854, tone: 'normal' },
    { from: '3', to: '6', drawStartF: 350, hideArrowStartF: 854, tone: 'normal' },
    { from: '4', to: '12', drawStartF: 358, hideArrowStartF: 854, tone: 'normal' },
    { from: '6', to: '12', drawStartF: 366, hideArrowStartF: 854, tone: 'normal' },
  ];

  // 6 self-loops (appear at 380, turn vermilion at 538, fade out at 568)
  const selfLoops: GraphEdgeDef[] = [
    { from: '12', to: '12', loopAngleDeg: -90, loopScale: 0.78, drawStartF: 382, tone: 'accent', highlightStartF: 538, fadeOutStartF: 568, fadeOutDurF: 24 },
    { from: '4', to: '4', loopAngleDeg: 180, loopScale: 0.78, drawStartF: 386, tone: 'accent', highlightStartF: 538, fadeOutStartF: 568, fadeOutDurF: 24 },
    { from: '6', to: '6', loopAngleDeg: 0, loopScale: 0.78, drawStartF: 390, tone: 'accent', highlightStartF: 538, fadeOutStartF: 568, fadeOutDurF: 24 },
    { from: '2', to: '2', loopAngleDeg: 180, loopScale: 0.78, drawStartF: 394, tone: 'accent', highlightStartF: 538, fadeOutStartF: 568, fadeOutDurF: 24 },
    { from: '3', to: '3', loopAngleDeg: 0, loopScale: 0.78, drawStartF: 398, tone: 'accent', highlightStartF: 538, fadeOutStartF: 568, fadeOutDurF: 24 },
    { from: '1', to: '1', loopAngleDeg: 90, loopScale: 0.78, drawStartF: 402, tone: 'accent', highlightStartF: 538, fadeOutStartF: 568, fadeOutDurF: 24 },
  ];

  // 5 bypassable transitive edges (wide outer arcs so they NEVER graze nodes 2, 3, 4, 6)
  const transEdges: GraphEdgeDef[] = [
    { from: '1', to: '4', curve: -220, drawStartF: 410, dashed: true, tone: 'accent', highlightStartF: 626, fadeOutStartF: 742, fadeOutDurF: 22 },
    { from: '1', to: '6', curve: 220, drawStartF: 416, dashed: true, tone: 'accent', highlightStartF: 752, fadeOutStartF: 778, fadeOutDurF: 22 },
    { from: '2', to: '12', curve: -220, drawStartF: 422, dashed: true, tone: 'accent', highlightStartF: 752, fadeOutStartF: 778, fadeOutDurF: 22 },
    { from: '3', to: '12', curve: 220, drawStartF: 428, dashed: true, tone: 'accent', highlightStartF: 752, fadeOutStartF: 778, fadeOutDurF: 22 },
    { from: '1', to: '12', curve: -16, drawStartF: 434, dashed: true, tone: 'accent', highlightStartF: 752, fadeOutStartF: 778, fadeOutDurF: 22 },
  ];

  const slimSteps = [
    { num: '01', title: '删全部自环', sub: '每个数必整除自己', enterF: 539, checkF: 584 },
    { num: '02', title: '删传递跨层边', sub: '如 1→2→4 擦 1→4', enterF: 621, checkF: 794 },
    { num: '03', title: '省箭头向上连', sub: '默认由小指大', enterF: 849, checkF: 896 },
  ];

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
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 122,
          }}
        >
          {/* Title Row */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: PAPER.ink }}>
              哈斯图 3 步瘦身法
            </div>
            <Tex math="\langle S_{12},\, \mid \rangle" size={44} color={PAPER.accent} />
          </div>

          {/* Zero-barrier symbol translation */}
          {frame >= 76 && (
            <div
              style={{
                marginTop: 14,
                paddingBottom: 16,
                borderBottom: `1px solid ${PAPER.rule}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(frame, 78, 16)),
              }}
            >
              <Tex math="S_{12} = \{1,\, 2,\, 3,\, 4,\, 6,\, 12\}" size={30} color={PAPER.ink} />
              <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: PAPER.muted }}>
                <Tex math="\mid" size={28} color={PAPER.accent} /> 即「能整除」· 向上连线
              </span>
            </div>
          )}

          {/* Centerpiece 6-node S_12 Hasse Slimming Stage */}
          {frame >= 165 && (
            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}>
              <DirectedGraph
                surface="paper"
                frame={frame}
                width={720}
                height={470}
                nodes={s12Nodes}
                edges={[...transEdges, ...selfLoops, ...coverEdges]}
                nodeRadius={33}
                labelSize={34}
                enterStartF={170}
              />
            </div>
          )}

          {/* Bottom 3-Step Slimming Strip */}
          {frame >= 534 && (
            <div
              style={{
                marginTop: 22,
                paddingTop: 22,
                borderTop: `1px solid ${PAPER.ruleStrong}`,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 20,
              }}
            >
              {slimSteps.map((st) => {
                const t = easeOutQuart(prog(frame, st.enterF, 16));
                const active = frame >= st.enterF;
                return (
                  <div
                    key={st.num}
                    style={{
                      opacity: active ? t : 0.14,
                      transform: `translateY(${lerp(12, 0, active ? t : 0).toFixed(1)}px)`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                        {st.num}
                      </span>
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.ink }}>
                        {st.title}
                      </span>
                      {frame >= st.checkF && (
                        <HandCheck size={28} frame={frame} startF={st.checkF} durF={10} color={PAPER.accent} />
                      )}
                    </div>
                    <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                      {st.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 05 — EIGHT ELEMENTS: 哈斯图 8 元素的「双范围铁律」(local 0..1720f, Lab)
 * ============================================================================ */
export const Scene05EightElements: React.FC<Ep04SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.1, x: 0, y: 24, rx: 3.6, ry: -2.0, rz: 0 },
    { f: 160, scale: 1.02, x: 0, y: 4, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 390, scale: 1.04, x: 0, y: -4, rx: 2.6, ry: 0.8, rz: 0 },
    { f: 870, scale: 1.02, x: 0, y: -6, rx: 2.2, ry: -0.8, rz: 0 },
    { f: 1170, scale: 1.04, x: 0, y: -10, rx: 2.4, ry: 0.6, rz: 0 },
    { f: 1495, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0, rz: 0 },
    { f: 1720, scale: 0.94, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  // Phase 0: Climax Hero (0..152)
  const p0Op = easeOutQuart(prog(frame, 6, 16)) * (1 - easeInOutCubic(prog(frame, 136, 18)));

  // Phase 1: Interactive S_12 + Subset B Box + Rule 1 & Rule 2 (154..1480)
  const p1In = easeOutQuart(prog(frame, 154, 18));
  const p1Out = easeInOutCubic(prog(frame, 1462, 20));
  const p1Op = p1In * (1 - p1Out);

  // Phase 2: Punchline Contrast — Why no greatest element yet lub exists (1482..1720)
  const p2In = easeOutQuart(prog(frame, 1482, 18));

  const inRule1 = frame >= 376 && frame < 859;
  const inRule2 = frame >= 859 && frame < 1482;
  const showMin = frame >= 612 && frame < 744;
  const showMax = frame >= 744 && frame < 859;
  const showUpper = frame >= 1152;
  const showLower = frame >= 1326;

  const s12Nodes: GraphNodeDef[] = [
    {
      id: '12',
      x: 360,
      y: 56,
      labelTex: '12',
      tone: inRule1 ? 'muted' : showUpper ? 'gold' : 'normal',
      popStartF: showUpper ? 1155 : undefined,
      sideNote: showUpper ? (
        <>
          上界 · <Tex math="\operatorname{lub}=12" size={24} color={LAB.gold} />
        </>
      ) : undefined,
      sideAlign: 'right',
      sideColor: LAB.gold,
      sideRevealF: 1160,
    },
    {
      id: '4',
      x: 210,
      y: 170,
      labelTex: '4',
      tone: showMax ? 'accent' : inRule2 ? 'normal' : 'normal',
      popStartF: showMax ? 746 : undefined,
    },
    {
      id: '6',
      x: 510,
      y: 170,
      labelTex: '6',
      tone: showMax ? 'accent' : 'normal',
      popStartF: showMax ? 752 : undefined,
      sideNote: showMax ? (
        <>
          极大元 <Tex math="4,6" size={24} color={LAB.accent} />
        </>
      ) : undefined,
      sideAlign: 'right',
      sideColor: LAB.accent,
      sideRevealF: 754,
      sideOffsetX: 66,
    },
    {
      id: '2',
      x: 210,
      y: 298,
      labelTex: '2',
      tone: showMin ? 'accent' : 'normal',
      popStartF: showMin ? 614 : undefined,
    },
    {
      id: '3',
      x: 510,
      y: 298,
      labelTex: '3',
      tone: showMin ? 'accent' : 'normal',
      popStartF: showMin ? 620 : undefined,
      sideNote: showMin ? (
        <>
          极小元 <Tex math="2,3" size={24} color={LAB.accent} />
        </>
      ) : undefined,
      sideAlign: 'right',
      sideColor: LAB.accent,
      sideRevealF: 622,
      sideOffsetX: 66,
    },
    {
      id: '1',
      x: 360,
      y: 412,
      labelTex: '1',
      tone: inRule1 ? 'muted' : showLower ? 'accent' : 'normal',
      popStartF: showLower ? 1328 : undefined,
      sideNote: showLower ? (
        <>
          下界 · <Tex math="\operatorname{glb}=1" size={24} color={LAB.accent} />
        </>
      ) : undefined,
      sideAlign: 'right',
      sideColor: LAB.accent,
      sideRevealF: 1332,
    },
  ];

  const s12Edges: GraphEdgeDef[] = [
    { from: '1', to: '2', directed: false, tone: inRule1 ? 'muted' : showLower ? 'accent' : 'normal', highlightStartF: 1328 },
    { from: '1', to: '3', directed: false, tone: inRule1 ? 'muted' : showLower ? 'accent' : 'normal', highlightStartF: 1328 },
    { from: '2', to: '4', directed: false, tone: 'normal' },
    { from: '2', to: '6', directed: false, tone: 'normal' },
    { from: '3', to: '6', directed: false, tone: 'normal' },
    { from: '4', to: '12', directed: false, tone: inRule1 ? 'muted' : showUpper ? 'gold' : 'normal', highlightStartF: 1155 },
    { from: '6', to: '12', directed: false, tone: inRule1 ? 'muted' : showUpper ? 'gold' : 'normal', highlightStartF: 1155 },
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
        {/* Phase 0: Climax Hero */}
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
            <div style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 700, color: LAB.gold, letterSpacing: '0.1em' }}>
              动作 02 · 全片高光
            </div>
            <div style={{ marginTop: 18, fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: LAB.ink }}>
              哈斯图 8 元素
            </div>
            <div style={{ marginTop: 14, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: LAB.accent }}>
              双范围铁律
            </div>
            <div style={{ marginTop: 28 }}>
              <Tex math="\text{四元看框内 } B \quad \longleftrightarrow \quad \text{四界看全图 } A" size={34} color={LAB.muted} />
            </div>
          </div>
        )}

        {/* Phase 1: S_12 with Vermilion Dashed Subset Box B + Live Rule Ledger */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 118,
              opacity: p1Op,
              transform: `translateY(${lerp(16, 0, p1In).toFixed(1)}px)`,
            }}
          >
            {/* Top Context Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                paddingBottom: 16,
                borderBottom: `1px solid ${LAB.rule}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                <Tex math="\langle S_{12},\, \mid \rangle" size={38} color={LAB.ink} />
                {frame >= 205 && (
                  <span style={{ opacity: easeOutCubic(prog(frame, 208, 16)) }}>
                    <Tex math="B = \{2,\, 3,\, 4,\, 6\}" size={34} color={LAB.accent} />
                  </span>
                )}
              </div>

              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 26,
                  fontWeight: 700,
                  color: inRule2 ? LAB.gold : LAB.accent,
                  opacity: frame >= 376 ? 1 : 0,
                }}
              >
                {inRule2 ? '铁律 2 · 看全图 A' : '铁律 1 · 盯框内 B'}
              </span>
            </div>

            {/* Centerpiece S_12 Hasse with Dashed Subset Frame B */}
            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}>
              <DirectedGraph
                surface="lab"
                frame={frame}
                width={720}
                height={468}
                nodes={s12Nodes}
                edges={s12Edges}
                nodeRadius={33}
                labelSize={34}
                enterStartF={158}
                subsetBox={{
                  x: 122,
                  y: 118,
                  width: 476,
                  height: 232,
                  labelTex: 'B',
                  revealStartF: 206,
                  dimStartF: 872,
                  color: LAB.accent,
                }}
              />
            </div>

            {/* Bottom Dynamic Rule Ledger */}
            <div style={{ marginTop: 22, paddingTop: 22, borderTop: `1px solid ${LAB.ruleStrong}` }}>
              {/* Rule 1 Ledger (376..858) */}
              {inRule1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 22, opacity: easeOutQuart(prog(frame, 378, 16)) }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.accent }}>
                      铁律 1：极小 / 极大 / 最小 / 最大元
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.ink }}>
                      只准在框内 <Tex math="B" size={28} color={LAB.accent} /> 里找
                    </span>
                  </div>

                  {frame >= 612 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingBottom: 16,
                        borderBottom: `1px solid ${LAB.rule}`,
                        opacity: easeOutCubic(prog(frame, 614, 14)),
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <span style={{ fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>极小元：</span>
                        <Tex math="2,\ 3" size={36} color={LAB.accent} />
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>
                        最小元：<span style={{ color: LAB.ink, fontWeight: 700 }}>无</span>（2, 3 平起平坐）
                      </div>
                    </div>
                  )}

                  {frame >= 744 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutCubic(prog(frame, 746, 14)),
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <span style={{ fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>极大元：</span>
                        <Tex math="4,\ 6" size={36} color={LAB.accent} />
                      </div>
                      <div style={{ fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>
                        最大元：<span style={{ color: LAB.ink, fontWeight: 700 }}>无</span>（4, 6 平起平坐）
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Rule 2 Ledger (859..1480) */}
              {inRule2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 22, opacity: easeOutQuart(prog(frame, 862, 16)) }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.gold }}>
                      铁律 2：上界 / 下界 / <Tex math="\operatorname{lub}" size={32} color={LAB.gold} /> /{' '}
                      <Tex math="\operatorname{glb}" size={32} color={LAB.gold} />
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: LAB.ink }}>
                      跳出框，去全图 <Tex math="A" size={28} color={LAB.gold} /> 里找
                    </span>
                  </div>

                  {frame >= 1152 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingBottom: 16,
                        borderBottom: `1px solid ${LAB.rule}`,
                        opacity: easeOutCubic(prog(frame, 1155, 14)),
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <span style={{ fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>全图上界：</span>
                        <Tex math="\{12\}" size={34} color={LAB.gold} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>最小上界</span>
                        <Tex math="\operatorname{lub}(B) = 12" size={34} color={LAB.gold} />
                      </div>
                    </div>
                  )}

                  {frame >= 1326 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutCubic(prog(frame, 1328, 14)),
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <span style={{ fontFamily: FONT_SANS, fontSize: 27, color: LAB.muted }}>全图下界：</span>
                        <Tex math="\{1\}" size={34} color={LAB.accent} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>最大下界</span>
                        <Tex math="\operatorname{glb}(B) = 1" size={34} color={LAB.accent} />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Phase 2: Mic-Drop Punchline — Why No Greatest Element Yet lub Exists */}
        {frame >= 1480 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 235,
              opacity: p2In,
              transform: `translateY(${lerp(20, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 700, color: LAB.gold, letterSpacing: '0.06em' }}>
              一句点透考场大坑
            </div>
            <div style={{ marginTop: 18, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: LAB.ink, lineHeight: 1.28 }}>
              为什么「无最大元」，
              <br />
              却有「上确界」？
            </div>

            <div style={{ marginTop: 64, display: 'flex', flexDirection: 'column', gap: 40 }}>
              {frame >= 1574 && (
                <div
                  style={{
                    paddingBottom: 30,
                    borderBottom: `1px solid ${LAB.ruleStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 1576, 16)),
                  }}
                >
                  <div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: LAB.accent }}>
                      最大元：必须住在 <Tex math="B" size={40} color={LAB.accent} /> 里面
                    </div>
                    <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>
                      <Tex math="4" size={28} color={LAB.ink} /> 和 <Tex math="6" size={28} color={LAB.ink} /> 平起平坐 → 不存在
                    </div>
                  </div>
                  <Tex math="\in B" size={44} color={LAB.accent} />
                </div>
              )}

              {frame >= 1636 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 1638, 16)),
                  }}
                >
                  <div>
                    <div style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: LAB.gold }}>
                      上界 / 上确界：可以住在 <Tex math="B" size={40} color={LAB.gold} /> 外面
                    </div>
                    <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 26, color: LAB.muted }}>
                      全图 <Tex math="S_{12}" size={28} color={LAB.ink} /> 顶上的 <Tex math="12" size={28} color={LAB.gold} /> 盖住全部 →{' '}
                      <Tex math="\operatorname{lub}(B) = 12" size={28} color={LAB.gold} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Tex math="\in A" size={44} color={LAB.gold} />
                    <HandCheck size={42} frame={frame} startF={1665} durF={12} color={LAB.gold} />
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
 * SCENE 06 — RECAP: 考场三步照抄清单 (local 0..590f, Warm Paper)
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep04SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 260, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 590, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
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
      title: '三大闭包',
      tex: 'r,\\ s,\\ t',
      desc: (
        <>
          <Tex math="r" size={28} color={PAPER.accent} /> 补自环、
          <Tex math="s" size={28} color={PAPER.accent} /> 补返程、
          <Tex math="t" size={28} color={PAPER.accent} /> 补捷径（双向边来回走别漏自环！）
        </>
      ),
      enterF: 56,
    },
    {
      num: '02',
      title: '画哈斯图',
      tex: '\\langle S_n,\\, \\mid \\rangle',
      desc: '三步瘦身：去全部自环、去能绕道的传递边、从小到大向上连',
      enterF: 280,
    },
    {
      num: '03',
      title: '找 8 元素',
      tex: 'B \\subseteq A',
      desc: (
        <>
          极小 / 极大 / 最小 / 最大元只盯框内 <Tex math="B" size={28} color={PAPER.accent} />；上界 / 下界 /{' '}
          <Tex math="\operatorname{lub}" size={28} color={PAPER.ink} /> /{' '}
          <Tex math="\operatorname{glb}" size={28} color={PAPER.ink} /> 看全图{' '}
          <Tex math="A" size={28} color={PAPER.accent} />
        </>
      ),
      enterF: 418,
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
            top: 178,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: PAPER.ink }}>
            考场三步清单
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={390} frame={frame} startF={14} durF={18} />
          </div>

          <div style={{ marginTop: 64, display: 'flex', flexDirection: 'column', gap: 46 }}>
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
                    <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 27, color: PAPER.muted, lineHeight: 1.54 }}>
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
 * SCENE 07 — QUIZ HOLD: 结尾阶梯 3 题（全 KaTeX 行内公式 + 安全区 56 帧锁定）
 * local 0..600f, FREEZE_LOCAL = 544 (last sub ends at 537 -> 56 frozen frames)
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep04SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 544;
  const f = Math.min(frame, FREEZE_LOCAL);

  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 16, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 110, scale: 1.0, x: 0, y: 0, rx: 0.8, ry: 0, rz: 0 },
    { f: 380, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
    { f: FREEZE_LOCAL, scale: 1.0, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const quizzes = [
    {
      idx: '01',
      tag: '10 秒防坑心算',
      body: (
        <>
          设 <Tex math="A = \{1,\, 2\}" size={32} color={PAPER.ink} />，
          <Tex math="R = \{\langle 1,2\rangle,\ \langle 2,1\rangle\}" size={32} color={PAPER.ink} />，求传递闭包{' '}
          <Tex math="t(R)" size={32} color={PAPER.accent} /> 共有几个有序对？
        </>
      ),
      enterF: 82,
    },
    {
      idx: '02',
      tag: '闭包计算',
      body: (
        <>
          设 <Tex math="A = \{1,\, 2,\, 3\}" size={32} color={PAPER.ink} />，
          <Tex math="R = \{\langle 1,2\rangle,\ \langle 2,3\rangle\}" size={32} color={PAPER.ink} />，分别写出{' '}
          <Tex math="r(R)" size={32} color={PAPER.accent} />、
          <Tex math="s(R)" size={32} color={PAPER.accent} /> 和{' '}
          <Tex math="t(R)" size={32} color={PAPER.accent} />。
        </>
      ),
      enterF: 188,
    },
    {
      idx: '03',
      tag: '哈斯图 8 元素',
      body: (
        <>
          在整除偏序集 <Tex math="\langle S_{24},\, \mid \rangle" size={32} color={PAPER.ink} /> 中，对子集{' '}
          <Tex math="B = \{2,\, 3,\, 4,\, 6\}" size={32} color={PAPER.ink} />，求{' '}
          <Tex math="B" size={32} color={PAPER.accent} /> 的极小元、极大元、全部上界，以及{' '}
          <Tex math="\operatorname{lub}(B)" size={32} color={PAPER.accent} /> 和{' '}
          <Tex math="\operatorname{glb}(B)" size={32} color={PAPER.accent} />。
        </>
      ),
      enterF: 282,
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
        breathIntensity={f >= 370 ? 0 : 0.7}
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

          <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 34 }}>
            {quizzes.map((q) => {
              const t = easeOutQuart(prog(f, q.enterF, 18));
              return (
                <div
                  key={q.idx}
                  style={{
                    paddingBottom: 26,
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
                      fontSize: 31,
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

          {f >= 436 && (
            <div
              style={{
                marginTop: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 438, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                二元关系与哈斯图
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
