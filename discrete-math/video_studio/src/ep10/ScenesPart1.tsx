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
  HandCross,
  HandStrike,
  HandUnderline,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  GroupUpgradeTower,
  RingFieldCompare,
  TowerTierDef,
} from './AlgebraPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep10SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK: 撕掉抽象代数恐惧 (local 0..590f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep10SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 215, scale: 1.02, x: 0, y: 4, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 275, scale: 1.03, x: 0, y: -4, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 455, scale: 1.01, x: 0, y: -6, rx: 1.6, ry: 0.4, rz: 0 },
    { f: 590, scale: 1.04, x: 0, y: 0, rx: 1.4, ry: 0, rz: 0 },
  ];

  // Phase 1: Scary terminology pile + vermilion strike-through (0..265)
  const p1Out = easeInOutCubic(prog(frame, 245, 22));
  const p1Op = 1 - p1Out;

  // Phase 2: One upgrade line + 2 core actions (262..590)
  const p2In = easeOutQuart(prog(frame, 262, 20));

  const scaryTermsRow1 = [
    { text: '代数系统', enterF: 12, rot: -1.8 },
    { text: '半群', enterF: 44, rot: 2.1 },
    { text: '独异点', enterF: 74, rot: -1.4 },
    { text: '群', enterF: 102, rot: 1.6 },
  ];
  const scaryTermsRow2 = [
    { text: '阿贝尔群', enterF: 126, rot: 1.5 },
    { text: '环', enterF: 158, rot: -2.2 },
    { text: '域', enterF: 184, rot: 1.8 },
  ];

  const struck = frame >= 216;
  const strikeFade = easeOutCubic(prog(frame, 220, 18));

  const miniSteps = [
    { idx: '0', label: '封闭' },
    { idx: '1', label: '结合' },
    { idx: '2', label: '单位元' },
    { idx: '3', label: '逆元' },
    { idx: '4', label: '交换' },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="paper"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="cut"
        exitStyle="whip-left"
        paperTextureSrc={PAPER_TEXTURE}
      >
        {/* Phase 1: Term clutter -> struck away */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 175,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -26).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 68, fontWeight: 700, color: PAPER.ink, lineHeight: 1.15 }}>
              代数系统与群环域
            </div>
            <div style={{ marginTop: 14, fontFamily: FONT_SANS, fontSize: 28, color: PAPER.muted }}>
              一翻到这一章，就被满页抽象名词劝退？
            </div>

            {/* Cluttered terminology block */}
            <div
              style={{
                position: 'relative',
                marginTop: 108,
                padding: '44px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 44,
              }}
            >
              {/* Row 1 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 28,
                  opacity: struck ? lerp(1, 0.34, strikeFade) : 1,
                }}
              >
                {scaryTermsRow1.map((item) => {
                  const pop = anticipatePop(frame, item.enterF, 14, {
                    dipScale: 0.9,
                    overshootScale: 1.07,
                  });
                  return (
                    <div
                      key={item.text}
                      style={{
                        padding: '16px 26px',
                        borderRadius: 10,
                        border: `1.5px solid ${PAPER.ruleStrong}`,
                        backgroundColor: PAPER.card,
                        fontFamily: FONT_SERIF,
                        fontSize: 42,
                        fontWeight: 700,
                        color: PAPER.ink,
                        opacity: pop.opacity,
                        transform: `rotate(${item.rot}deg) scale(${pop.scale.toFixed(4)})`,
                      }}
                    >
                      {item.text}
                    </div>
                  );
                })}
              </div>

              {/* Row 2 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 36,
                  opacity: struck ? lerp(1, 0.34, strikeFade) : 1,
                }}
              >
                {scaryTermsRow2.map((item) => {
                  const pop = anticipatePop(frame, item.enterF, 14, {
                    dipScale: 0.9,
                    overshootScale: 1.07,
                  });
                  return (
                    <div
                      key={item.text}
                      style={{
                        padding: '16px 34px',
                        borderRadius: 10,
                        border: `1.5px solid ${PAPER.ruleStrong}`,
                        backgroundColor: PAPER.card,
                        fontFamily: FONT_SERIF,
                        fontSize: 44,
                        fontWeight: 700,
                        color: PAPER.ink,
                        opacity: pop.opacity,
                        transform: `rotate(${item.rot}deg) scale(${pop.scale.toFixed(4)})`,
                      }}
                    >
                      {item.text}
                    </div>
                  );
                })}
              </div>

              {/* Vermilion HandStrike slashing through the chaos */}
              {frame >= 214 && (
                <>
                  <HandStrike
                    width={860}
                    height={90}
                    frame={frame}
                    startF={214}
                    durF={15}
                    color={PAPER.accent}
                    strokeWidth={7}
                    style={{ left: 30, top: 48 }}
                  />
                  <HandStrike
                    width={720}
                    height={90}
                    frame={frame}
                    startF={222}
                    durF={14}
                    color={PAPER.accent}
                    strokeWidth={7}
                    style={{ left: 100, top: 174 }}
                  />
                </>
              )}
            </div>
          </div>
        )}

        {/* Phase 2: One upgrade line + 2 core actions */}
        {frame >= 260 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 176,
              opacity: p2In,
              transform: `translateY(${lerp(24, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 600, color: PAPER.accent }}>
              别被名字吓住，本质只有一句话
            </div>
            <div style={{ marginTop: 14, fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: PAPER.ink, lineHeight: 1.18 }}>
              同一条「升级打怪线」
            </div>
            <div style={{ marginTop: 10 }}>
              <HandUnderline width={620} frame={frame} startF={280} durF={20} color={PAPER.accent} strokeWidth={5} />
            </div>

            {/* 5-step rule ladder preview */}
            {frame >= 325 && (
              <div
                style={{
                  marginTop: 46,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  opacity: easeOutQuart(prog(frame, 328, 16)),
                }}
              >
                {miniSteps.map((st, idx) => {
                  const stT = easeOutCubic(prog(frame, 336 + idx * 10, 12));
                  return (
                    <React.Fragment key={st.idx}>
                      <div
                        style={{
                          flex: 1,
                          padding: '16px 8px',
                          borderRadius: 10,
                          border: `1.5px solid ${idx === 4 ? PAPER.accent : PAPER.ruleStrong}`,
                          backgroundColor: idx === 4 ? 'rgba(217, 68, 41, 0.08)' : PAPER.card,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 6,
                          opacity: stT,
                          transform: `translateY(${lerp(12, 0, stT).toFixed(1)}px)`,
                        }}
                      >
                        <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: PAPER.accent }}>
                          Lv.{st.idx}
                        </span>
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: PAPER.ink }}>
                          {st.label}
                        </span>
                      </div>
                      {idx < miniSteps.length - 1 && (
                        <Tex math="\to" size={26} color={PAPER.soft} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            {/* Today's 2 core actions */}
            <div style={{ marginTop: 72, display: 'flex', flexDirection: 'column', gap: 34 }}>
              {frame >= 430 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 28,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 434, 16)),
                    transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 434, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 42, fontWeight: 700, color: PAPER.accent }}>
                      01
                    </span>
                    <div>
                      <div style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.ink }}>
                        一张 4 级升级塔
                      </div>
                      <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>
                        30 秒认清群、环、域全部身份
                      </div>
                    </div>
                  </div>
                  <Tex math="\langle S,\, * \rangle" size={38} color={PAPER.accent} />
                </div>
              )}

              {frame >= 480 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 28,
                    borderBottom: `1px solid ${PAPER.ruleStrong}`,
                    opacity: easeOutQuart(prog(frame, 484, 16)),
                    transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 484, 16))).toFixed(1)}px)`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 42, fontWeight: 700, color: PAPER.accent }}>
                      02
                    </span>
                    <div>
                      <div style={{ fontFamily: FONT_SERIF, fontSize: 40, fontWeight: 700, color: PAPER.ink }}>
                        证群 5 步不漏分模板
                      </div>
                      <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 26, color: PAPER.muted }}>
                        专治期末自定义新运算压轴大题
                      </div>
                    </div>
                  </div>
                  <Tex math="a * b = a + b + ab" size={30} color={PAPER.accent} />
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
 * SCENE 02 — GROUP UPGRADE TOWER (local 0..1290f, Obsidian Lab)
 * ============================================================================ */
export const Scene02GroupTower: React.FC<Ep10SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 14, rx: 2.6, ry: -1.2, rz: 0 },
    { f: 150, scale: 1.02, x: 0, y: 10, rx: 2.0, ry: -0.6, rz: 0 },
    { f: 600, scale: 1.02, x: 0, y: 0, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 1080, scale: 1.02, x: 0, y: -8, rx: 1.8, ry: -0.4, rz: 0 },
    { f: 1290, scale: 1.01, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  const tiers: TowerTierDef[] = [
    {
      level: 0,
      name: '代数系统',
      axiomLabel: '封闭性',
      axiomTex: 'a, b \\in S \\implies a * b \\in S',
      revealF: 129,
      exampleRevealF: 207,
      exampleNote: '算完没跑出集合',
      exampleStatus: 'plain',
    },
    {
      level: 1,
      name: '半群',
      axiomLabel: '+ 结合律',
      axiomTex: '(a * b) * c = a * (b * c)',
      revealF: 300,
      exampleRevealF: 476,
      exampleTex: '\\langle \\mathbb{Z}^+,\\ + \\rangle',
      exampleNote: '无 0，停在半群',
      exampleStatus: 'stuck',
    },
    {
      level: 2,
      name: '独异点',
      alias: '含幺半群',
      axiomLabel: '+ 单位元',
      axiomTex: 'a * e = e * a = a',
      revealF: 580,
      exampleRevealF: 786,
      exampleTex: '\\langle \\mathbb{N},\\ + \\rangle',
      exampleNote: '有 0 无负数，卡在这！',
      exampleStatus: 'stuck',
    },
    {
      level: 3,
      name: '群',
      axiomLabel: '+ 逆元',
      axiomTex: '\\forall a,\\ a * a^{-1} = e',
      revealF: 886,
      exampleRevealF: 987,
      exampleNote: '全员能算回 e · 正式成群',
      exampleStatus: 'plain',
    },
    {
      level: 4,
      name: '阿贝尔群',
      alias: '交换群',
      axiomLabel: '+ 交换律',
      axiomTex: 'a * b = b * a',
      revealF: 1072,
      exampleRevealF: 1171,
      exampleTex: '\\langle \\mathbb{Z},\\ + \\rangle',
      exampleNote: '全体整数加法 · 满级通关',
      exampleStatus: 'pass',
    },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <MacroCameraStage
        surface="lab"
        frame={frame}
        durationFrames={durationFrames}
        keyframes={camKfs}
        enterStyle="whip-left"
        exitStyle="pull-out"
      >
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 104,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                动作 1 · 单运算结构
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: LAB.ink }}>
                群的 4 级升级塔
              </div>
            </div>
            <div style={{ paddingBottom: 6 }}>
              <Tex math="\langle S,\, * \rangle" size={40} color={LAB.gold} />
            </div>
          </div>

          {/* The Vertical Upgrade Tower (total height ~886px -> ends at ~1145px, clear of subtitles) */}
          <div style={{ marginTop: 28 }}>
            <GroupUpgradeTower frame={frame} tiers={tiers} />
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — RING & FIELD COMPARISON (local 0..1000f, Warm Paper)
 * ============================================================================ */
export const Scene03RingField: React.FC<Ep10SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 14, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 200, scale: 1.01, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 730, scale: 1.03, x: 0, y: -12, rx: 2.2, ry: -0.6, rz: 0 },
    { f: 1000, scale: 1.02, x: 0, y: -10, rx: 1.8, ry: 0, rz: 0 },
  ];

  const trapT = easeOutQuart(prog(frame, 737, 18));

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
            top: 118,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                双运算结构
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: PAPER.ink }}>
                25 秒分清「环」和「域」
              </div>
            </div>
            <Tex math="\langle R,\ +,\ \cdot \rangle" size={34} color={PAPER.muted} />
          </div>

          {/* Dual-column table */}
          <div style={{ marginTop: 34 }}>
            <RingFieldCompare
              frame={frame}
              ringRevealF={134}
              ringExampleF={287}
              fieldRevealF={417}
              fieldExampleF={640}
              ovalZeroF={756}
            />
          </div>

          {/* Only pitfall banner: Why exclude 0? */}
          {frame >= 735 && (
            <div
              style={{
                marginTop: 36,
                padding: '24px 28px',
                borderRadius: 12,
                borderLeft: `5px solid ${PAPER.accent}`,
                borderTop: `1px solid ${PAPER.accent}`,
                borderRight: `1px solid ${PAPER.rule}`,
                borderBottom: `1px solid ${PAPER.rule}`,
                backgroundColor: 'rgba(217, 68, 41, 0.065)',
                opacity: trapT,
                transform: `translateY(${lerp(18, 0, trapT).toFixed(1)}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                唯一坑点：为什么域的乘法必须「去掉 0」？
              </div>

              {frame >= 840 && (
                <div
                  style={{
                    marginTop: 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 18,
                    opacity: easeOutCubic(prog(frame, 844, 14)),
                  }}
                >
                  <Tex math="\forall x,\quad 0 \cdot x = 0 \neq 1" size={38} color={PAPER.ink} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 30, fontWeight: 700, color: PAPER.accent }}>
                      0 无乘法逆元
                    </span>
                    <HandCross size={36} frame={frame} startF={933} durF={12} color={PAPER.accent} />
                  </div>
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
