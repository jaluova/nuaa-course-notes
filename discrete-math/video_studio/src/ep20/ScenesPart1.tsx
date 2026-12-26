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
  HighlightSweep,
  MacroCameraStage,
  SubtitleCue,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import {
  CorridorTilingVisualizer,
  StarsAndBarsVisualizer,
  StarsBarsMode,
  StepBox,
} from './CombRecPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

export interface Ep20SceneProps {
  frame: number;
  durationFrames: number;
  subtitles: SubtitleCue[];
}

/* ============================================================================
 * SCENE 01 — HOOK: 组合与递推三大压轴题 (local 0..520f, Warm Paper)
 * ============================================================================ */
export const Scene01Hook: React.FC<Ep20SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.5, ry: -1.0, rz: 0 },
    { f: 160, scale: 1.02, x: 0, y: 4, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 380, scale: 1.02, x: 0, y: -6, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 520, scale: 1.03, x: 0, y: -10, rx: 2.0, ry: 0, rz: 0 },
  ];

  const traps = [
    {
      num: '01',
      title: '不定方程带上下界',
      desc: '普通隔板法只能算非负，一加下界、上界约束直接懵',
      math: 'x_1 \\ge 2,\\; 1 \\le x_2 \\le 4',
      enterF: 90,
    },
    {
      num: '02',
      title: '铺砖题列不出递推',
      desc: '面对 1×n 走廊干瞪眼，不知道怎么拆子问题与初值',
      math: '1 \\times n \\;\\longrightarrow\\; a_n = \\,?',
      enterF: 154,
    },
    {
      num: '03',
      title: '递推冒出平方项',
      desc: '出现 b_n² 非线性项，线性特征方程当场失效',
      math: 'b_n^2 - 4b_{n-1}^2 + 3b_{n-2}^2 = 0',
      enterF: 218,
    },
  ];

  const payoffT = easeOutQuart(prog(frame, 344, 18));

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
        <div
          style={{
            position: 'absolute',
            left: CANVAS.marginX,
            right: CANVAS.marginX,
            top: 128,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 24,
              fontWeight: 700,
              color: PAPER.accent,
              letterSpacing: '0.04em',
            }}
          >
            组合计数与递推 · 进阶压轴
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONT_SERIF,
              fontSize: 64,
              fontWeight: 700,
              color: PAPER.ink,
              lineHeight: 1.18,
            }}
          >
            三大最易卡壳题型
          </div>
          <div style={{ marginTop: 10 }}>
            <HandUnderline width={480} frame={frame} startF={22} durF={20} double />
          </div>

          <div
            style={{
              marginTop: 48,
              display: 'flex',
              flexDirection: 'column',
              gap: 26,
            }}
          >
            {traps.map((item) => {
              const t = easeOutQuart(prog(frame, item.enterF, 18));
              return (
                <div
                  key={item.num}
                  style={{
                    padding: '22px 26px',
                    borderRadius: 12,
                    backgroundColor: PAPER.card,
                    border: `1.2px solid ${PAPER.ruleStrong}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    opacity: t,
                    transform: `translateY(${lerp(20, 0, t).toFixed(1)}px)`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 14,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 30,
                          fontWeight: 700,
                          color: PAPER.accent,
                        }}
                      >
                        {item.num}
                      </span>
                      <span
                        style={{
                          fontFamily: FONT_SERIF,
                          fontSize: 34,
                          fontWeight: 700,
                          color: PAPER.ink,
                        }}
                      >
                        {item.title}
                      </span>
                    </div>
                    <HandCross
                      size={32}
                      frame={frame}
                      startF={item.enterF + 14}
                      durF={12}
                      color={PAPER.accent}
                    />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: FONT_SANS,
                        fontSize: 22,
                        color: PAPER.muted,
                        lineHeight: 1.4,
                      }}
                    >
                      {item.desc}
                    </span>
                    <div style={{ flexShrink: 0 }}>
                      <Tex math={item.math} size={25} color={PAPER.accent} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {frame >= 340 && (
            <div
              style={{
                marginTop: 42,
                padding: '22px 28px',
                borderRadius: 12,
                borderLeft: `6px solid ${PAPER.accent}`,
                backgroundColor: 'rgba(217, 68, 41, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: payoffT,
                transform: `translateY(${lerp(14, 0, payoffT).toFixed(1)}px)`,
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 35,
                    fontWeight: 700,
                    color: PAPER.ink,
                  }}
                >
                  三招打通：<span style={{ color: PAPER.accent }}>预支扣反面 · 盯尾砖 · 一招换元</span>
                </div>
              </div>
              <HandCheck size={38} frame={frame} startF={452} durF={12} color={PAPER.accent} />
            </div>
          )}
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 02 — STARS & BARS 3-LEVEL JUMP (local 0..1520f, Obsidian Lab)
 *   Mother equation: x1 + x2 + x3 = 10 -> L1=66, L2=36, L3=26
 * ============================================================================ */
export const Scene02StarsBars: React.FC<Ep20SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 355, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 938, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 1520, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  const level: StarsBarsMode =
    frame < 355 ? 'L1' : frame < 938 ? 'L2' : 'L3';

  const levelMeta = [
    { id: 'L1', label: 'L1 非负解', ans: '66' },
    { id: 'L2', label: 'L2 带下界', ans: '36' },
    { id: 'L3', label: 'L3 卡上界', ans: '26' },
  ] as const;

  const visEnterF = level === 'L1' ? 170 : level === 'L2' ? 625 : 1125;
  const visBarF = level === 'L1' ? 215 : level === 'L2' ? 670 : 1245;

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
            top: 94,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
            题型 01 · 不定方程整数解 3 级跳
          </div>
          <div
            style={{
              marginTop: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div style={{ fontFamily: FONT_SERIF, fontSize: 46, fontWeight: 700, color: LAB.ink }}>
              隔板法上下界通解
            </div>
            <div
              style={{
                padding: '8px 18px',
                borderRadius: 10,
                border: `1.2px solid ${LAB.gold}`,
                backgroundColor: 'rgba(215, 179, 108, 0.10)',
              }}
            >
              <Tex math="x_1 + x_2 + x_3 = 10" size={30} color={LAB.gold} />
            </div>
          </div>

          {/* 3-level progress rail */}
          <div
            style={{
              marginTop: 22,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 14,
            }}
          >
            {levelMeta.map((lv) => {
              const active = lv.id === level;
              const done =
                (lv.id === 'L1' && frame >= 305) ||
                (lv.id === 'L2' && frame >= 878) ||
                (lv.id === 'L3' && frame >= 1420);
              return (
                <div
                  key={lv.id}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 10,
                    border: active
                      ? `2px solid ${LAB.accent}`
                      : `1px solid ${LAB.ruleStrong}`,
                    backgroundColor: active
                      ? 'rgba(229, 75, 48, 0.14)'
                      : 'rgba(243, 239, 231, 0.03)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 22,
                      fontWeight: active ? 700 : 500,
                      color: active ? LAB.ink : LAB.muted,
                    }}
                  >
                    {lv.label}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 24,
                      fontWeight: 700,
                      color: done ? (active ? LAB.accent : LAB.gold) : LAB.soft,
                    }}
                  >
                    {done ? lv.ans : '···'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Tactile Balls & Bars Diagram */}
          <div style={{ marginTop: 24 }}>
            <StarsAndBarsVisualizer
              frame={frame}
              mode={level}
              enterF={visEnterF}
              barStartF={visBarF}
            />
          </div>

          {/* Dynamic Phase Derivation Panel */}
          <div style={{ marginTop: 24 }}>
            {level === 'L1' && frame >= 175 && (
              <div
                style={{
                  padding: '26px 30px',
                  borderRadius: 12,
                  border: `1.5px solid ${LAB.ruleStrong}`,
                  backgroundColor: 'rgba(243, 239, 231, 0.045)',
                  opacity: easeOutQuart(prog(frame, 180, 18)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 34, fontWeight: 700, color: LAB.ink }}>
                    L1 · 非负整数解
                  </div>
                  <Tex math="x_1, x_2, x_3 \ge 0" size={30} color={LAB.gold} />
                </div>

                <div style={{ marginTop: 20, fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>
                  通用隔板公式：<Tex math="\binom{n + k - 1}{k - 1}" size={32} color={LAB.ink} />
                  （<Tex math="n = 10" size={26} color={LAB.gold} /> 球，<Tex math="k = 3" size={26} color={LAB.gold} /> 堆）
                </div>

                {frame >= 278 && (
                  <div
                    style={{
                      marginTop: 24,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 282, 16)),
                    }}
                  >
                    <Tex math="\binom{10 + 3 - 1}{3 - 1} = \binom{12}{2}" size={40} color={LAB.ink} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <Tex math="= 66" size={50} color={LAB.accent} />
                      <HandCheck size={40} frame={frame} startF={305} durF={12} color={LAB.accent} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {level === 'L2' && (
              <div
                style={{
                  padding: '24px 28px',
                  borderRadius: 12,
                  border: `1.6px solid ${LAB.gold}`,
                  backgroundColor: 'rgba(215, 179, 108, 0.075)',
                  opacity: easeOutQuart(prog(frame, 355, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 33, fontWeight: 700, color: LAB.ink }}>
                    L2 · 带下界约束
                  </div>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                    口诀：先预支，再分！
                  </span>
                </div>

                <div style={{ marginTop: 16 }}>
                  <Tex math="x_1 \ge 2,\quad x_2 \ge 1,\quad x_3 \ge 0" size={32} color={LAB.gold} />
                </div>

                {frame >= 635 && (
                  <div
                    style={{
                      marginTop: 18,
                      paddingTop: 16,
                      borderTop: `1px solid ${LAB.rule}`,
                      opacity: easeOutCubic(prog(frame, 640, 16)),
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted, marginBottom: 10 }}>
                      令换元（减掉预支球，全部归零成非负）：
                    </div>
                    <Tex
                      math="y_1 = x_1 - 2,\quad y_2 = x_2 - 1,\quad y_3 = x_3 \quad (y_i \ge 0)"
                      size={27}
                      color={LAB.ink}
                    />
                  </div>
                )}

                {frame >= 780 && (
                  <div
                    style={{
                      marginTop: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 785, 16)),
                    }}
                  >
                    <Tex math="y_1 + y_2 + y_3 = 7 \;\implies\; \binom{9}{2}" size={34} color={LAB.ink} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Tex math="= 36" size={48} color={LAB.accent} />
                      <HandCheck size={40} frame={frame} startF={878} durF={12} color={LAB.accent} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {level === 'L3' && (
              <div
                style={{
                  padding: '24px 28px',
                  borderRadius: 12,
                  border: `1.8px solid ${LAB.accent}`,
                  backgroundColor: 'rgba(229, 75, 48, 0.09)',
                  opacity: easeOutQuart(prog(frame, 938, 16)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 33, fontWeight: 700, color: LAB.ink }}>
                    L3 · 再卡上界
                  </div>
                  <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
                    口诀：总解 − 违约反面
                  </span>
                </div>

                <div style={{ marginTop: 14 }}>
                  <Tex
                    math="x_1 \ge 2,\;\; 1 \le x_2 \le 4,\;\; x_3 \ge 0 \;\iff\; y_2 \le 3"
                    size={27}
                    color={LAB.gold}
                  />
                </div>

                {frame >= 1175 && (
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 14,
                      borderTop: `1px solid ${LAB.rule}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      opacity: easeOutCubic(prog(frame, 1180, 16)),
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
                        违约反面 <Tex math="y_2 \ge 4" size={28} color={LAB.accent} />（再预支 4 球，剩 <Tex math="7-4=3" size={26} color={LAB.ink} />）
                      </span>
                    </div>
                    {frame >= 1315 && (
                      <div style={{ opacity: easeOutCubic(prog(frame, 1320, 14)) }}>
                        <Tex
                          math="\text{违约数} = \binom{3 + 3 - 1}{2} = \binom{5}{2} = 10"
                          size={30}
                          color={LAB.ink}
                        />
                      </div>
                    )}
                    {frame >= 1395 && (
                      <div
                        style={{
                          marginTop: 4,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          opacity: easeOutCubic(prog(frame, 1398, 14)),
                        }}
                      >
                        <Tex math="\text{最终解数} = 36 - 10" size={34} color={LAB.muted} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <Tex math="= 26" size={50} color={LAB.accent} />
                          <HandCheck size={42} frame={frame} startF={1425} durF={12} color={LAB.accent} />
                        </div>
                      </div>
                    )}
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
 * SCENE 03 — TILING RECURRENCE MODELING (local 0..1570f, Warm Paper)
 *   1x1 gray (1 color) + 1x2 red/gold (2 colors) -> a_n = a_{n-1} + 2a_{n-2}
 *   a_1 = 1, a_2 = 3 -> a_n = (2^{n+1} + (-1)^n) / 3
 * ============================================================================ */
export const Scene03TilingModel: React.FC<Ep20SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.04, x: 0, y: 12, rx: 2.2, ry: -1.0, rz: 0 },
    { f: 373, scale: 1.02, x: 0, y: 2, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 1015, scale: 1.02, x: 0, y: -4, rx: 1.8, ry: -0.6, rz: 0 },
    { f: 1570, scale: 1.02, x: 0, y: -6, rx: 1.6, ry: 0, rz: 0 },
  ];

  const phase: 'intro' | 'split' | 'solve' =
    frame < 373 ? 'intro' : frame < 1015 ? 'split' : 'solve';

  const recPop = anticipatePop(frame, 875, 16, { alreadyVisible: true, overshootScale: 1.04 });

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
            top: 94,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
            题型 02 · 实际问题递推建模
          </div>
          <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 48, fontWeight: 700, color: PAPER.ink }}>
            铺砖建模：<span style={{ color: PAPER.accent }}>盯紧最后一格</span>
          </div>

          {/* PHASE A: Problem Setup + Mantra (f < 373) */}
          {phase === 'intro' && (
            <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 28 }}>
              <CorridorTilingVisualizer frame={frame} mode="intro" enterF={60} />

              {frame >= 290 && (
                <div
                  style={{
                    padding: '24px 28px',
                    borderRadius: 12,
                    border: `2px solid ${PAPER.accent}`,
                    backgroundColor: 'rgba(217, 68, 41, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutQuart(prog(frame, 294, 16)),
                  }}
                >
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.accent, fontWeight: 700 }}>
                      考场唯一建模口诀
                    </div>
                    <div
                      style={{
                        marginTop: 6,
                        fontFamily: FONT_SERIF,
                        fontSize: 38,
                        fontWeight: 700,
                        color: PAPER.ink,
                      }}
                    >
                      别瞎枚举 → 只盯「最后一格怎么贴」！
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PHASE B: Tail-Tile Split + Recurrence Pop (373..1014) */}
          {phase === 'split' && (
            <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 24 }}>
              <CorridorTilingVisualizer
                frame={frame}
                mode="split"
                enterF={373}
                caseAF={373}
                caseBF={603}
              />

              {frame >= 868 && (
                <div
                  style={{
                    padding: '26px 30px',
                    borderRadius: 14,
                    backgroundColor: PAPER.card,
                    border: `2.2px solid ${PAPER.accent}`,
                    opacity: easeOutQuart(prog(frame, 871, 16)),
                    transform: `scale(${recPop.scale.toFixed(4)})`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
                      两类互斥相加 · 递推式秒出
                    </span>
                    <Tex math="n \ge 3" size={26} color={PAPER.muted} />
                  </div>
                  <div style={{ marginTop: 18, position: 'relative', display: 'inline-block' }}>
                    <HighlightSweep
                      frame={frame}
                      startF={890}
                      durF={20}
                      style={{ left: -8, right: -8, top: 6, bottom: 2 }}
                    />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <Tex math="a_n = a_{n-1} + 2a_{n-2}" size={52} color={PAPER.ink} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PHASE C: Initial Values + Characteristic Equation + Closed Form (1015..1570) */}
          {phase === 'solve' && (
            <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <CorridorTilingVisualizer frame={frame} mode="init" enterF={1015} />

              <StepBox
                surface="paper"
                frame={frame}
                enterF={1174}
                stepLabel="特征方程求根"
                note="a_n = a_{n-1} + 2a_{n-2}"
                math="r^2 - r - 2 = 0 \;\implies\; (r - 2)(r + 1) = 0"
                mathSize={30}
                subMath="r_1 = 2,\quad r_2 = -1 \;\implies\; a_n = A\cdot 2^n + B\cdot (-1)^n"
                subMathSize={26}
              />

              <StepBox
                surface="paper"
                frame={frame}
                enterF={1370}
                stepLabel="代入初值解通项"
                note="A = 2/3,  B = 1/3"
                math="a_n = \dfrac{2^{n+1} + (-1)^n}{3}"
                mathSize={44}
                accent
                checkF={1435}
              />

              {frame >= 1445 && (
                <div
                  style={{
                    padding: '16px 24px',
                    borderRadius: 10,
                    backgroundColor: PAPER.card,
                    border: `1.2px solid ${PAPER.ruleStrong}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: easeOutCubic(prog(frame, 1450, 14)),
                  }}
                >
                  <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: PAPER.muted }}>
                    前三项验算
                  </span>
                  <Tex
                    math="a_1 = 1,\quad a_2 = 3,\quad a_3 = 5 \;\;\text{零误差 ✓}"
                    size={29}
                    color={PAPER.accent}
                  />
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
