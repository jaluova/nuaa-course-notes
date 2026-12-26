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
  HandOval,
  HandStrike,
  HandUnderline,
  MacroCameraStage,
} from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';
import { Ep07SceneProps } from './ScenesPart1';
import {
  K33GraphDiagram,
  K5GraphDiagram,
  PlanarSquareDiagram,
} from './SpecialGraphPrimitives';

const PAPER_TEXTURE = staticFile('textures/warm_paper_macro.png');

/* ============================================================================
 * SCENE 04 — PLANAR EULER FORMULA & TWO INEQUALITIES (Obsidian Lab, 0..1410f)
 * Phase 1 (0..898): Square+Diagonal counting (n=4, m=5, r=3 w/ outer face) -> n-m+r=2
 * Phase 2 (898..1410): 2-line derivation -> m <= 3n-6 and m <= 2n-4 (no triangle)
 * ============================================================================ */
export const Scene04PlanarEuler: React.FC<Ep07SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.07, x: 0, y: 18, rx: 3.0, ry: -1.5, rz: 0 },
    { f: 160, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: -0.5, rz: 0 },
    { f: 895, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: 0.5, rz: 0 },
    { f: 1210, scale: 1.03, x: 0, y: -10, rx: 2.2, ry: -0.4, rz: 0 },
    { f: 1410, scale: 0.96, x: 0, y: 0, rx: 0, ry: 0, rz: 0 },
  ];

  const p1Out = easeInOutCubic(prog(frame, 888, 18));
  const p1Op = 1 - p1Out;
  const p2In = easeOutQuart(prog(frame, 902, 18));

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
        {/* Phase 1: Square + Diagonal -> Outer Face -> n - m + r = 2 */}
        {p1Op > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 124,
              opacity: p1Op,
              transform: `translateY(${(p1Out * -22).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: LAB.accent }}>
              判别 03 · 平面图欧拉公式
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: LAB.ink }}>
              数面数：千万别漏外部面！
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={590} frame={frame} startF={24} durF={20} color={LAB.accent} />
            </div>

            {/* Visual Square + Diagonal + Outer Face R3 Arrow */}
            {frame >= 142 && (
              <div style={{ marginTop: 22 }}>
                <PlanarSquareDiagram
                  frame={frame}
                  enterF={147}
                  innerFacesF={378}
                  outerFaceF={425}
                />
              </div>
            )}

            {/* Live Count Row: n=4, m=5, r=3 -> 4-5+3=2 */}
            {frame >= 254 && (
              <div
                style={{
                  marginTop: 18,
                  display: 'flex',
                  gap: 18,
                  opacity: easeOutQuart(prog(frame, 259, 16)),
                }}
              >
                {[
                  { label: '点数', tex: 'n = 4', active: frame >= 259, accent: false },
                  { label: '边数', tex: 'm = 5', active: frame >= 290, accent: false },
                  { label: '面数（含外部面）', tex: 'r = 3', active: frame >= 514, accent: true },
                ].map((c) => (
                  <div
                    key={c.label}
                    style={{
                      flex: 1,
                      padding: '16px 18px',
                      borderRadius: 12,
                      backgroundColor: c.accent && c.active ? 'rgba(229, 75, 48, 0.14)' : 'rgba(243,239,231,0.04)',
                      border: `1.5px solid ${c.accent && c.active ? LAB.accent : LAB.ruleStrong}`,
                      textAlign: 'center',
                      opacity: c.active ? 1 : 0.32,
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: c.accent ? LAB.accent : LAB.muted }}>
                      {c.label}
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <Tex math={c.tex} size={36} color={c.accent ? LAB.accent : LAB.ink} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Core Euler Formula Box */}
            {frame >= 570 && (
              <div
                style={{
                  marginTop: 24,
                  padding: '24px 30px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(215, 179, 108, 0.09)',
                  border: `2px solid ${LAB.gold}`,
                  opacity: easeOutQuart(prog(frame, 575, 18)),
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.gold }}>
                      连通平面图欧拉公式
                    </div>
                    <div style={{ marginTop: 6, fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
                      验证：<Tex math="4 - 5 + 3 = 2" size={26} color={LAB.ink} />
                    </div>
                  </div>
                  <Tex math="n - m + r = 2" size={56} color={LAB.gold} />
                </div>

                {frame >= 776 && (
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 14,
                      borderTop: `1px solid ${LAB.rule}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutCubic(prog(frame, 781, 16)),
                    }}
                  >
                    <span style={{ fontFamily: FONT_SANS, fontSize: 24, color: LAB.muted }}>
                      若有 <Tex math="k" size={26} color={LAB.ink} /> 个连通块，公式推广为：
                    </span>
                    <Tex math="n - m + r = k + 1" size={34} color={LAB.ink} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Phase 2: Two-Line Derivation -> Two Exam Swords */}
        {frame >= 898 && (
          <div
            style={{
              position: 'absolute',
              left: CANVAS.marginX,
              right: CANVAS.marginX,
              top: 132,
              opacity: p2In,
              transform: `translateY(${lerp(20, 0, p2In).toFixed(1)}px)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: LAB.accent }}>
              两行推出 · 证非平面的两把利剑
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT_SERIF, fontSize: 56, fontWeight: 700, color: LAB.ink }}>
              两个必背平面图不等式
            </div>
            <div style={{ marginTop: 8 }}>
              <HandUnderline width={540} frame={frame} startF={916} durF={18} color={LAB.accent} />
            </div>

            {/* Two-Line Derivation Card */}
            <div
              style={{
                marginTop: 34,
                padding: '26px 30px',
                borderRadius: 14,
                backgroundColor: 'rgba(243, 239, 231, 0.04)',
                border: `1.5px solid ${LAB.ruleStrong}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                opacity: easeOutQuart(prog(frame, 904, 18)),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                  ① 每条边贡献 2 次面度，每面至少 3 条边：
                </span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <Tex
                  math="2m = \sum_{i=1}^{r} \deg(R_i) \ge 3r \implies r \le \dfrac{2m}{3}"
                  size={36}
                  color={LAB.ink}
                />
              </div>
              <div
                style={{
                  paddingTop: 14,
                  borderTop: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                  ② 代入 <Tex math="n - m + r = 2" size={28} color={LAB.gold} /> 消去 <Tex math="r" size={28} color={LAB.gold} />：
                </span>
                <Tex math="2 \le n - m + \dfrac{2m}{3}" size={34} color={LAB.ink} />
              </div>
            </div>

            {/* Sword 1: m <= 3n - 6 */}
            {frame >= 1066 && (
              <div
                style={{
                  marginTop: 34,
                  padding: '28px 32px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(215, 179, 108, 0.10)',
                  border: `2px solid ${LAB.gold}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 1070, 18)),
                  transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 1070, 18))).toFixed(1)}px)`,
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 23, fontWeight: 700, color: LAB.gold }}>
                    利剑 1 · 一般简单连通平面图（<Tex math="n \ge 3" size={24} color={LAB.gold} />）
                  </div>
                  <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                    每面至少 3 条边（<Tex math="\deg(R_i) \ge 3" size={26} color={LAB.ink} />）
                  </div>
                </div>
                <div style={{ position: 'relative', padding: '8px 18px' }}>
                  <Tex math="m \le 3n - 6" size={48} color={LAB.gold} />
                  <HandOval
                    width={326}
                    height={90}
                    frame={frame}
                    startF={1130}
                    durF={16}
                    color={LAB.gold}
                    strokeWidth={3.8}
                    style={{ position: 'absolute', left: -12, top: -6 }}
                  />
                </div>
              </div>
            )}

            {/* Sword 2: m <= 2n - 4 (No triangles) */}
            {frame >= 1202 && (
              <div
                style={{
                  marginTop: 28,
                  padding: '28px 32px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(229, 75, 48, 0.13)',
                  border: `2.2px solid ${LAB.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: easeOutQuart(prog(frame, 1206, 18)),
                  transform: `translateY(${lerp(18, 0, easeOutQuart(prog(frame, 1206, 18))).toFixed(1)}px)`,
                }}
              >
                <div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 23, fontWeight: 700, color: LAB.accent }}>
                    利剑 2 · 不含三角形（如二部图）
                  </div>
                  <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 25, color: LAB.muted }}>
                    每面至少 4 条边（<Tex math="\deg(R_i) \ge 4" size={26} color={LAB.ink} />）→ 收紧！
                  </div>
                </div>
                <div style={{ position: 'relative', padding: '8px 18px' }}>
                  <Tex math="m \le 2n - 4" size={48} color={LAB.accent} />
                  <HandOval
                    width={326}
                    height={90}
                    frame={frame}
                    startF={1310}
                    durF={16}
                    color={LAB.accent}
                    strokeWidth={4}
                    style={{ position: 'absolute', left: -12, top: -6 }}
                  />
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
 * SCENE 05 — PROVING K5 & K3,3 NON-PLANAR (Warm Paper, local 0..1230f)
 * Two crisp side-by-side proof columns
 * ============================================================================ */
export const Scene05K5K33: React.FC<Ep07SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 16, rx: 2.5, ry: -1.4, rz: 0 },
    { f: 180, scale: 1.02, x: 0, y: 0, rx: 2.0, ry: -0.5, rz: 0 },
    { f: 620, scale: 1.02, x: 0, y: -4, rx: 2.0, ry: 0.6, rz: 0 },
    { f: 1050, scale: 1.03, x: 0, y: -8, rx: 2.2, ry: 0, rz: 0 },
    { f: 1230, scale: 1.03, x: 0, y: -8, rx: 2.0, ry: 0, rz: 0 },
  ];

  const leftIn = easeOutQuart(prog(frame, 182, 18));
  const rightIn = easeOutQuart(prog(frame, 622, 18));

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
            top: 120,
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 27, fontWeight: 700, color: PAPER.accent }}>
            期末压轴证明 · 照抄拿满分
          </div>
          <div style={{ marginTop: 8, fontFamily: FONT_SERIF, fontSize: 54, fontWeight: 700, color: PAPER.ink }}>
            反证法秒证 <Tex math="K_5" size={54} color={PAPER.accent} /> 与 <Tex math="K_{3,3}" size={54} color={PAPER.accent} /> 非平面
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={620} frame={frame} startF={24} durF={20} />
          </div>

          {/* Two Proof Columns */}
          <div style={{ marginTop: 34, display: 'flex', gap: 26, alignItems: 'stretch' }}>
            {/* Left Column: K5 */}
            <div
              style={{
                flex: 1,
                padding: '24px 22px 26px',
                borderRadius: 14,
                backgroundColor: PAPER.card,
                border: `1.8px solid ${frame >= 501 ? PAPER.accent : PAPER.ruleStrong}`,
                opacity: leftIn,
                transform: `translateY(${lerp(20, 0, leftIn).toFixed(1)}px)`,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <Tex math="K_5" size={44} color={PAPER.ink} />
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 600, color: PAPER.muted }}>
                  5 点两两相连
                </span>
              </div>

              <div style={{ marginTop: 10 }}>
                <K5GraphDiagram frame={frame} enterF={186} />
              </div>

              {/* Proof Steps for K5 */}
              <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {frame >= 296 && (
                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(23,23,23,0.035)',
                      opacity: easeOutCubic(prog(frame, 300, 14)),
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
                      ① 假设是平面图：
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <Tex math="n = 5,\quad m = 10" size={32} color={PAPER.ink} />
                    </div>
                  </div>
                )}

                {frame >= 416 && (
                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(23,23,23,0.035)',
                      opacity: easeOutCubic(prog(frame, 420, 14)),
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
                      ② 代入一般不等式：
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <Tex math="m \le 3n - 6 = 9" size={32} color={PAPER.ink} />
                    </div>
                  </div>
                )}

                {frame >= 498 && (
                  <div
                    style={{
                      padding: '16px 18px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(217, 68, 41, 0.11)',
                      border: `2px solid ${PAPER.accent}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutQuart(prog(frame, 501, 14)),
                    }}
                  >
                    <div>
                      <Tex math="10 \le 9" size={38} color={PAPER.accent} />
                      <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                        矛盾 → 非平面图！
                      </div>
                    </div>
                    <HandCross size={46} frame={frame} startF={520} durF={12} color={PAPER.accent} strokeWidth={5.5} />
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: K3,3 */}
            <div
              style={{
                flex: 1,
                padding: '24px 22px 26px',
                borderRadius: 14,
                backgroundColor: PAPER.card,
                border: `1.8px solid ${frame >= 1084 ? PAPER.accent : PAPER.ruleStrong}`,
                opacity: rightIn,
                transform: `translateY(${lerp(20, 0, rightIn).toFixed(1)}px)`,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <Tex math="K_{3,3}" size={44} color={PAPER.ink} />
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 600, color: PAPER.muted }}>
                  左右各 3 点二部图
                </span>
              </div>

              <div style={{ marginTop: 10 }}>
                <K33GraphDiagram frame={frame} enterF={626} />
              </div>

              {/* Proof Steps for K3,3 */}
              <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {frame >= 764 && (
                  <div
                    style={{
                      padding: '12px 16px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(23,23,23,0.035)',
                      opacity: easeOutCubic(prog(frame, 768, 14)),
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
                      ① 假设是平面图：
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <Tex math="n = 6,\quad m = 9" size={32} color={PAPER.ink} />
                    </div>
                  </div>
                )}

                {/* Trap strike-through: 3n-6 = 12 fails! */}
                {frame >= 828 && (
                  <div
                    style={{
                      position: 'relative',
                      padding: '10px 14px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(23,23,23,0.025)',
                      border: `1px dashed ${PAPER.ruleStrong}`,
                      opacity: easeOutCubic(prog(frame, 832, 14)),
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 21, color: PAPER.soft }}>
                      套 <Tex math="3n-6=12" size={22} color={PAPER.soft} />（<Tex math="9\le 12" size={22} color={PAPER.soft} /> 无矛盾）
                    </div>
                    <HandStrike
                      width={344}
                      height={40}
                      frame={frame}
                      startF={916}
                      durF={14}
                      color={PAPER.accent}
                      strokeWidth={3.8}
                      style={{ top: 4, left: 10 }}
                    />
                  </div>
                )}

                {/* Key insight: Bipartite -> No triangles -> 2n - 4 = 8 */}
                {frame >= 958 && (
                  <div
                    style={{
                      padding: '12px 16px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(23,23,23,0.035)',
                      opacity: easeOutCubic(prog(frame, 961, 14)),
                    }}
                  >
                    <div style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: PAPER.accent }}>
                      ② 二部图无三角形（无奇圈）：
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <Tex math="m \le 2n - 4 = 8" size={32} color={PAPER.ink} />
                    </div>
                  </div>
                )}

                {frame >= 1080 && (
                  <div
                    style={{
                      padding: '16px 18px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(217, 68, 41, 0.11)',
                      border: `2px solid ${PAPER.accent}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: easeOutQuart(prog(frame, 1084, 14)),
                    }}
                  >
                    <div>
                      <Tex math="9 \le 8" size={38} color={PAPER.accent} />
                      <div style={{ marginTop: 6, fontFamily: FONT_SERIF, fontSize: 26, fontWeight: 700, color: PAPER.accent }}>
                        矛盾 → 非平面图！
                      </div>
                    </div>
                    <HandCross size={46} frame={frame} startF={1104} durF={12} color={PAPER.accent} strokeWidth={5.5} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </MacroCameraStage>

      <EditorialSubtitle frame={frame} subtitles={subtitles} surface="paper" />
    </div>
  );
};

/* ============================================================================
 * SCENE 06 — RECAP: 考场三步照抄清单 (Warm Paper, local 0..790f)
 * ============================================================================ */
export const Scene06Recap: React.FC<Ep07SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const camKfs: CameraKeyframe[] = [
    { f: 0, scale: 1.05, x: 0, y: 18, rx: 2.6, ry: -1.4, rz: 0 },
    { f: 340, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0.6, rz: 0 },
    { f: 790, scale: 1.01, x: 0, y: -6, rx: 1.8, ry: 0, rz: 0 },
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
      title: '欧拉看奇度点',
      tex: '0\\text{ 欧拉} \\mid 2\\text{ 半欧拉}',
      desc: (
        <>
          连通无向图只数奇度点：<Tex math="0" size={26} color={PAPER.accent} /> 个是欧拉图、
          <Tex math="2" size={26} color={PAPER.accent} /> 个是半欧拉图，其余一律不是
        </>
      ),
      enterF: 58,
    },
    {
      num: '02',
      title: '哈密顿不反用',
      tex: 'p(G-V_1)>k',
      desc: (
        <>
          删点裂块 <Tex math="p(G-V_1) > k" size={26} color={PAPER.accent} /> 证「不是」；
          不相邻两点 <Tex math="d(u)+d(v)\ge n" size={26} color={PAPER.ink} /> 证「是」（不满足绝不能判不是）
        </>
      ),
      enterF: 179,
    },
    {
      num: '03',
      title: '平面图两把剑',
      tex: 'n - m + r = 2',
      desc: (
        <>
          牢记 <Tex math="r" size={26} color={PAPER.accent} /> 含外部面；证非平面：一般用{' '}
          <Tex math="m \le 3n-6" size={26} color={PAPER.ink} />，无三角形用{' '}
          <Tex math="m \le 2n-4" size={26} color={PAPER.accent} />
        </>
      ),
      enterF: 449,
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
            top: 168,
          }}
        >
          <div style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: PAPER.ink }}>
            考场三步照抄清单
          </div>
          <div style={{ marginTop: 8 }}>
            <HandUnderline width={510} frame={frame} startF={14} durF={20} />
          </div>

          <div style={{ marginTop: 58, display: 'flex', flexDirection: 'column', gap: 44 }}>
            {steps.map((st) => {
              const t = easeOutQuart(prog(frame, st.enterF, 18));
              return (
                <div
                  key={st.num}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 24,
                    paddingBottom: 30,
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
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontFamily: FONT_SERIF, fontSize: 42, fontWeight: 700, color: PAPER.ink }}>
                          {st.title}
                        </span>
                        <HandCheck size={34} frame={frame} startF={st.enterF + 12} durF={10} color={PAPER.accent} />
                      </div>
                      <Tex math={st.tex} size={27} color={PAPER.accent} />
                    </div>
                    <div
                      style={{
                        marginTop: 14,
                        fontFamily: FONT_SANS,
                        fontSize: 27,
                        color: PAPER.muted,
                        lineHeight: 1.54,
                      }}
                    >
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
 * SCENE 07 — QUIZ HOLD: 结尾阶梯 3 题（全 KaTeX + 安全区 left:76, right:110, top:138..1120）
 * local 0..580f, FREEZE_LOCAL = 530 (last sub ends at 521 -> 50 frozen frames >= 40f)
 * ============================================================================ */
export const Scene07Quiz: React.FC<Ep07SceneProps> = ({
  frame,
  durationFrames,
  subtitles,
}) => {
  const FREEZE_LOCAL = 530;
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
      tag: '10 秒心算',
      body: (
        <>
          完全图 <Tex math="K_4" size={34} color={PAPER.accent} /> 和{' '}
          <Tex math="K_5" size={34} color={PAPER.accent} /> 哪个是欧拉图？请用奇度点数说明理由。
        </>
      ),
      enterF: 83,
    },
    {
      idx: '02',
      tag: '欧拉公式',
      body: (
        <>
          一个连通平面图有 <Tex math="8" size={33} color={PAPER.accent} /> 个顶点、
          <Tex math="13" size={33} color={PAPER.accent} /> 条边，它把平面分成几个面（含外部面）？
        </>
      ),
      enterF: 210,
    },
    {
      idx: '03',
      tag: '防坑证明',
      body: (
        <>
          一个 <Tex math="7" size={33} color={PAPER.accent} /> 个顶点的简单连通图不含三角形，如果它有{' '}
          <Tex math="11" size={33} color={PAPER.accent} /> 条边，它能画成平面图吗？请说明理由。
        </>
      ),
      enterF: 304,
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

          {f >= 410 && (
            <div
              style={{
                marginTop: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: easeOutCubic(prog(f, 413, 18)),
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: PAPER.accent }}>
                完整步骤与答案见评论区 ↓
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: PAPER.soft }}>
                欧拉 · 哈密顿 · 平面图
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
