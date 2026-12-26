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
  HandOval,
  HandUnderline,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  RingTierDef,
  RingUpgradeTower,
  StepProofCard,
} from './RingFieldPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep13SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK: 从群升级到双运算环与域 (local 0..570f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep13SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -0.9, rz: 0 },
    { f: 210, scale: 1.02, x: 0, y: 4, rx: 1.8, ry: 0.5, rz: 0 },
    { f: 420, scale: 1.01, x: 0, y: -4, rx: 1.6, ry: -0.4, rz: 0 },
    { f: 570, scale: 1.03, x: 0, y: 0, rx: 1.4, ry: 0, rz: 0 },
  ];

  const upgradePop = anticipatePop(frame, 60, 16, {
    alreadyVisible: false,
    dipScale: 0.94,
    overshootScale: 1.04,
  });

  const bones = [
    {
      num: '01',
      title: '自定义双运算证含幺交换环',
      sub: '防死机：加法零元与乘法幺元别搞反',
      tex: '\\langle \\mathbb{Z},\\, \\oplus,\\, \\odot \\rangle',
      enterF: 288,
    },
    {
      num: '02',
      title: '抓零因子与可逆元判域',
      sub: '模算术口诀 + 实数对环坐标轴秒杀',
      tex: 'a \\odot b = 0_R',
      enterF: 383,
    },
    {
      num: '03',
      title: '5 步模板拿下非阿贝尔群',
      sub: '矩阵群示范 + 一次函数左复合避坑',
      tex: 'AB \\neq BA',
      enterF: 463,
    },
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
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 128,
          }}
        >
          {/* Main Title */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
            离散数学 · 难题攻坚
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT_SERIF,
              fontSize: 64,
              fontWeight: 700,
              color: PAPER.ink,
              lineHeight: 1.16,
            }}
          >
            环域零因子与非阿贝尔群
          </div>
          <div style={{ marginTop: 10 }}>
            <HandUnderline width={540} frame={frame} startF={18} durF={20} color={PAPER.accent} strokeWidth={5} />
          </div>

          {/* Upgrade bridge: Single-op Group -> Dual-op Ring & Field */}
          <div
            style={{
              marginTop: 42,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            <div
              style={{
                flex: 1,
                padding: '22px 24px',
                borderRadius: 12,
                border: `1.5px solid ${PAPER.ruleStrong}`,
                backgroundColor: PAPER.card,
                opacity: easeOutQuart(prog(frame, 10, 16)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>单运算 · 已过关</div>
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.ink }}>群</span>
                <Tex math="\langle G,\, * \rangle" size={34} color={PAPER.muted} />
              </div>
            </div>

            <div style={{ opacity: easeOutCubic(prog(frame, 54, 14)) }}>
              <Tex math="\Longrightarrow" size={40} color={PAPER.accent} />
            </div>

            <div
              style={{
                flex: 1.25,
                padding: '22px 24px',
                borderRadius: 12,
                border: `2px solid ${PAPER.accent}`,
                backgroundColor: 'rgba(217, 68, 41, 0.075)',
                opacity: upgradePop.opacity,
                transform: `scale(${upgradePop.scale.toFixed(4)})`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: PAPER.accent }}>
                双运算 · 压轴重灾区
              </div>
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                  环与域
                </span>
                <Tex math="\langle R,\, \oplus,\, \odot \rangle" size={34} color={PAPER.accent} />
              </div>
            </div>
          </div>

          {/* 3 Hard Bones Roadmap */}
          {frame >= 208 && (
            <div style={{ marginTop: 54 }}>
              <div
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 26,
                  fontWeight: 700,
                  color: PAPER.ink,
                  opacity: easeOutQuart(prog(frame, 210, 16)),
                }}
              >
                今天一口气拆透 <span style={{ color: PAPER.accent }}>3 块硬骨头</span>
              </div>

              <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 28 }}>
                {bones.map((b) => {
                  const t = easeOutQuart(prog(frame, b.enterF, 16));
                  return (
                    <div
                      key={b.num}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 16,
                        paddingBottom: 24,
                        borderBottom: `1px solid ${PAPER.ruleStrong}`,
                        opacity: t,
                        transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                        <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 700, color: PAPER.accent }}>
                          {b.num}
                        </span>
                        <div>
                          <div style={{ fontFamily: FONT_SERIF, fontSize: 36, fontWeight: 700, color: PAPER.ink }}>
                            {b.title}
                          </div>
                          <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                            {b.sub}
                          </div>
                        </div>
                      </div>
                      <Tex math={b.tex} size={30} color={PAPER.accent} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — RING -> FIELD 5-TIER UPGRADE TOWER (local 0..1060f, Obsidian Lab)
 * ============================================================================ */
export const Scene02RingTower: React.FC<Ep13SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 12, rx: 2.4, ry: -1.0, rz: 0 },
    { f: 260, scale: 1.02, x: 0, y: 6, rx: 1.8, ry: 0.4, rz: 0 },
    { f: 650, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: -0.5, rz: 0 },
    { f: 960, scale: 1.02, x: 0, y: -8, rx: 1.6, ry: 0.3, rz: 0 },
    { f: 1060, scale: 1.01, x: 0, y: -6, rx: 1.4, ry: 0, rz: 0 },
  ];

  const tiers: RingTierDef[] = [
    {
      level: 1,
      name: '环',
      axiomLabel: '三大底线',
      axiomTex: '+\\text{阿贝尔群},\\ \\cdot\\text{半群},\\ \\text{分配律}',
      revealF: 141,
      note: '双运算入门门槛',
    },
    {
      level: 2,
      name: '交换环',
      axiomLabel: '+ 乘法交换律',
      axiomTex: 'a \\cdot b = b \\cdot a',
      revealF: 411,
      note: '乘法可调换顺序',
    },
    {
      level: 3,
      name: '含幺交换环',
      axiomLabel: '+ 乘法幺元',
      axiomTex: '\\exists 1_R,\\ 1_R \\cdot a = a',
      revealF: 502,
      note: '存在乘法单位元',
    },
    {
      level: 4,
      name: '整环',
      axiomLabel: '+ 无零因子',
      axiomTex: 'ab = 0_R \\Rightarrow a=0_R \\text{ 或 } b=0_R',
      revealF: 842,
      note: '杜绝非零乘出零',
    },
    {
      level: 5,
      name: '域',
      axiomLabel: '+ 非零元可逆',
      axiomTex: '\\forall a \\neq 0_R,\\ \\exists a^{-1}',
      revealF: 908,
      goldPassF: 998,
      note: '加减乘除满级通关',
    },
  ];

  const zdBannerT = easeOutQuart(prog(frame, 615, 18));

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
            top: 94,
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 23, fontWeight: 700, color: LAB.accent }}>
                底层全景 · 双运算晋级路线
              </div>
              <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 52, fontWeight: 700, color: LAB.ink }}>
                环到域的 5 级升级塔
              </div>
            </div>
            <Tex math="\langle R,\ +,\ \cdot \rangle" size={38} color={LAB.gold} />
          </div>

          {/* 5-tier tower (height 758px -> ends ~976px) */}
          <div style={{ marginTop: 26 }}>
            <RingUpgradeTower frame={frame} tiers={tiers} />
          </div>

          {/* Zero-Divisor Human Translation Callout (sits cleanly at ~1000..1150px) */}
          {frame >= 612 && (
            <div
              style={{
                marginTop: 24,
                padding: '18px 24px',
                borderRadius: 12,
                borderLeft: `5px solid ${LAB.accent}`,
                borderTop: `1px solid ${LAB.accent}`,
                borderRight: `1px solid ${LAB.rule}`,
                borderBottom: `1px solid ${LAB.rule}`,
                backgroundColor: 'rgba(229, 75, 48, 0.095)',
                opacity: zdBannerT,
                transform: `translateY(${lerp(16, 0, zdBannerT).toFixed(1)}px)`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                  关键关卡 · 什么是「零因子」？
                </span>
                {frame >= 711 && (
                  <span
                    style={{
                      fontFamily: FONT_SERIF,
                      fontSize: 27,
                      fontWeight: 700,
                      color: LAB.ink,
                      opacity: easeOutCubic(prog(frame, 711, 14)),
                    }}
                  >
                    两个非零活人相乘 → 变成零元！
                  </span>
                )}
              </div>

              {frame >= 765 && (
                <div
                  style={{
                    marginTop: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutCubic(prog(frame, 765, 14)),
                  }}
                >
                  <Tex math="a \neq 0_R,\; b \neq 0_R,\; \text{但 } a \cdot b = 0_R" size={30} color={LAB.gold} />
                  <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                    无零因子 + 全可逆 ⇒ 域
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="lab" />
    </div>
  );
};

/* ============================================================================
 * SCENE 03 — CUSTOM RING <Z, oplus, odot> (local 0..1730f, Warm Paper)
 * ============================================================================ */
export const Scene03CustomRing: React.FC<Ep13SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -0.9, rz: 0 },
    { f: 560, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.5, rz: 0 },
    { f: 1215, scale: 1.03, x: 0, y: -4, rx: 2.0, ry: -0.5, rz: 0 },
    { f: 1730, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  // Phase A (0..1218): Check oplus & odot (highlight 0_R = -1 vs 1_R = 0)
  // Phase B (1216..1730): Check distributivity + prove NOT a field
  const pAOut = easeInOutCubic(prog(frame, 1200, 18));
  const pAOp = 1 - pAOut;
  const pBIn = easeOutQuart(prog(frame, 1216, 18));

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
            top: 96,
          }}
        >
          {/* Scene Title */}
          <div style={{ fontFamily: FONT_MONO, fontSize: 23, fontWeight: 700, color: PAPER.accent }}>
            题型 1 · 满分模板
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
            自定义双运算证含幺交换环
          </div>

          {/* Persistent Problem Statement */}
          <div
            style={{
              marginTop: 18,
              padding: '16px 22px',
              borderRadius: 10,
              border: `1.5px solid ${PAPER.ruleStrong}`,
              backgroundColor: PAPER.card,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              opacity: easeOutQuart(prog(frame, 36, 16)),
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <Tex math="a \oplus b = a + b + 1" size={34} color={PAPER.ink} />
              <Tex math="a \odot b = ab + a + b" size={34} color={PAPER.accent} />
            </div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
              在整数集 <Tex math="\mathbb{Z}" size={28} color={PAPER.ink} /> 上，证明{' '}
              <Tex math="\langle \mathbb{Z},\, \oplus,\, \odot \rangle" size={28} color={PAPER.ink} />{' '}
              是<strong style={{ color: PAPER.ink }}>含幺交换环</strong>，但<strong style={{ color: PAPER.accent }}>不是域</strong>。
            </div>
          </div>

          {/* PHASE A: Addition oplus & Multiplication odot */}
          {pAOp > 0.01 && (
            <div
              style={{
                marginTop: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                opacity: pAOp,
                transform: `translateY(${(pAOut * -20).toFixed(1)}px)`,
              }}
            >
              {/* Block 1: oplus -> Abelian group */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={406}
                stepNum="①"
                title="检验加法 ⊕（成阿贝尔群）"
                warningTag={frame >= 569 ? '头号陷阱：零元不是 0！' : undefined}
                highlight={frame >= 569}
                checkF={816}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                    封闭、结合 <Tex math="(a+b+c+2)" size={25} color={PAPER.ink} />、交换显然全成立。
                  </div>

                  {frame >= 615 && (
                    <div
                      style={{
                        padding: '12px 16px',
                        borderRadius: 8,
                        border: `1.5px solid ${PAPER.accent}`,
                        backgroundColor: 'rgba(217, 68, 41, 0.075)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        opacity: easeOutCubic(prog(frame, 616, 14)),
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Tex math="a \oplus 0_R = a \implies a + 0_R + 1 = a" size={30} color={PAPER.ink} />
                        {frame >= 690 && (
                          <span style={{ position: 'relative', display: 'inline-block', padding: '0 10px' }}>
                            <Tex math="0_R = -1" size={36} color={PAPER.accent} />
                            <HandOval
                              width={158}
                              height={54}
                              frame={frame}
                              startF={698}
                              durF={16}
                              color={PAPER.accent}
                              strokeWidth={3.8}
                              style={{ position: 'absolute', left: -6, top: -9 }}
                            />
                          </span>
                        )}
                      </div>

                      {frame >= 756 && (
                        <div style={{ opacity: easeOutCubic(prog(frame, 756, 14)) }}>
                          <Tex math="a \oplus x = -1 \implies \text{加法逆元 } x = -a - 2 \in \mathbb{Z}" size={29} color={PAPER.ink} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </StepProofCard>

              {/* Block 2: odot -> Commutative Monoid */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={856}
                stepNum="②"
                title="检验乘法 ⊙（含幺交换半群）"
                warningTag={frame >= 1057 ? '幺元反而是 0！' : undefined}
                highlight={frame >= 1057}
                checkF={1145}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 24, color: PAPER.muted }}>
                    封闭、结合、交换同样直接展开成立。
                  </div>

                  {frame >= 980 && (
                    <div
                      style={{
                        padding: '12px 16px',
                        borderRadius: 8,
                        border: `1.5px solid ${PAPER.accent}`,
                        backgroundColor: 'rgba(217, 68, 41, 0.075)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        opacity: easeOutCubic(prog(frame, 982, 14)),
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Tex math="a \odot 1_R = a \implies 1_R(a + 1) = 0" size={30} color={PAPER.ink} />
                        {frame >= 1055 && (
                          <span style={{ position: 'relative', display: 'inline-block', padding: '0 10px' }}>
                            <Tex math="1_R = 0" size={36} color={PAPER.accent} />
                            <HandOval
                              width={140}
                              height={54}
                              frame={frame}
                              startF={1064}
                              durF={16}
                              color={PAPER.accent}
                              strokeWidth={3.8}
                              style={{ position: 'absolute', left: -6, top: -9 }}
                            />
                          </span>
                        )}
                      </div>
                      {frame >= 1140 && (
                        <div
                          style={{
                            fontFamily: FONT_SANS,
                            fontSize: 23,
                            fontWeight: 700,
                            color: PAPER.accent,
                            opacity: easeOutCubic(prog(frame, 1142, 12)),
                          }}
                        >
                          切记：零元是 -1，幺元是 0，千万别搞反！
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </StepProofCard>
            </div>
          )}

          {/* PHASE B: Distributivity + Not a Field */}
          {frame >= 1214 && (
            <div
              style={{
                marginTop: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                opacity: pBIn,
                transform: `translateY(${lerp(18, 0, pBIn).toFixed(1)}px)`,
              }}
            >
              {/* Compact identity lock strip */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 20px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(23, 23, 23, 0.055)',
                  border: `1px solid ${PAPER.rule}`,
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
                  已锁定：加法零元 <Tex math="0_R = -1" size={26} color={PAPER.accent} />
                </span>
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
                  乘法幺元 <Tex math="1_R = 0" size={26} color={PAPER.accent} />
                </span>
              </div>

              {/* Block 3: Distributivity */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={1219}
                stepNum="③"
                title="验证乘法对加法分配律"
                checkF={1353}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <Tex
                    math="a \odot (b \oplus c) = a(b+c+1) + a + (b+c+1)"
                    size={28}
                    color={PAPER.muted}
                  />
                  <Tex
                    math="= ab + ac + 2a + b + c + 1"
                    size={33}
                    color={PAPER.ink}
                  />
                  <div style={{ opacity: easeOutCubic(prog(frame, 1280, 14)) }}>
                    <Tex
                      math="(a \odot b) \oplus (a \odot c) = (ab+a+b)+(ac+a+c)+1"
                      size={27}
                      color={PAPER.muted}
                    />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 1345, 14)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.ink }}>
                      6 项完全相等（交换故右分配同成立）
                    </span>
                    <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                      含幺交换环 ✓
                    </span>
                  </div>
                </div>
              </StepProofCard>

              {/* Block 4: Prove NOT a field */}
              <StepProofCard
                surface="paper"
                frame={frame}
                enterF={1427}
                stepNum="④"
                title="判非域：找一个无乘法逆元的非零元"
                highlight
                crossF={1652}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 25, color: PAPER.ink }}>
                    取非零元 <Tex math="a = 1" size={32} color={PAPER.accent} />（因{' '}
                    <Tex math="1 \neq 0_R = -1" size={28} color={PAPER.muted} />）
                  </div>

                  {frame >= 1495 && (
                    <div style={{ opacity: easeOutCubic(prog(frame, 1495, 14)) }}>
                      <Tex
                        math="1 \odot x = 1_R = 0 \implies x + 1 + x = 0 \implies 2x + 1 = 0"
                        size={30}
                        color={PAPER.ink}
                      />
                    </div>
                  )}

                  {frame >= 1565 && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: easeOutCubic(prog(frame, 1565, 14)),
                      }}
                    >
                      <Tex math="x = -\dfrac{1}{2} \notin \mathbb{Z}" size={38} color={PAPER.accent} />
                      <span style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: PAPER.accent }}>
                        无乘法逆元 · 不是域 ✗
                      </span>
                    </div>
                  )}
                </div>
              </StepProofCard>
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};
