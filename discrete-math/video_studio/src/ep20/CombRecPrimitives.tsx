import React from 'react';
import {
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  LAB,
  PAPER,
  SurfaceName,
} from '../vibe/tokens';
import {
  anticipatePop,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import { HandCheck } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. STARS & BARS VISUALIZER — Tactile Balls & Vermilion Partitions (Lab)
 * ============================================================================ */

export type StarsBarsMode = 'L1' | 'L2' | 'L3';

interface BallToken {
  kind: 'free' | 'pre' | 'viol' | 'bar';
  key: string;
}

export const StarsAndBarsVisualizer: React.FC<{
  frame: number;
  mode: StarsBarsMode;
  enterF?: number;
  barStartF?: number;
}> = ({ frame, mode, enterF = 0, barStartF = 16 }) => {
  const baseT = easeOutQuart(prog(frame, enterF, 18));

  // Build deterministic token rows per level so every count matches the math 100%:
  // L1: 10 free balls + 2 bars = 12 slots -> 3 | 4 | 3
  // L2: 2 pre(gold) + 1 free | 1 pre(gold) + 3 free | 3 free (total 10 balls = 3 pre + 7 free)
  // L3: showing the 7 free balls of y1+y2+y3=7, locking 4 violation balls into y2 -> 1 free | 4 viol + 1 free | 1 free (total 7 balls = 4 viol + 3 free)
  let tokens: BallToken[] = [];
  let binLabels: Array<{ tex: string; note: string; accent?: boolean }> = [];
  let captionLeft = '';
  let captionRight = '';

  if (mode === 'L1') {
    tokens = [
      { kind: 'free', key: 'b1' },
      { kind: 'free', key: 'b2' },
      { kind: 'free', key: 'b3' },
      { kind: 'bar', key: 'p1' },
      { kind: 'free', key: 'b4' },
      { kind: 'free', key: 'b5' },
      { kind: 'free', key: 'b6' },
      { kind: 'free', key: 'b7' },
      { kind: 'bar', key: 'p2' },
      { kind: 'free', key: 'b8' },
      { kind: 'free', key: 'b9' },
      { kind: 'free', key: 'b10' },
    ];
    binLabels = [
      { tex: 'x_1', note: '堆 1' },
      { tex: 'x_2', note: '堆 2' },
      { tex: 'x_3', note: '堆 3' },
    ];
    captionLeft = '10 个无差别球 + 2 块隔板 = 12 个位置';
    captionRight = '选 2 位插板';
  } else if (mode === 'L2') {
    tokens = [
      { kind: 'pre', key: 'p1a' },
      { kind: 'pre', key: 'p1b' },
      { kind: 'free', key: 'f1' },
      { kind: 'bar', key: 'bar1' },
      { kind: 'pre', key: 'p2a' },
      { kind: 'free', key: 'f2' },
      { kind: 'free', key: 'f3' },
      { kind: 'free', key: 'f4' },
      { kind: 'bar', key: 'bar2' },
      { kind: 'free', key: 'f5' },
      { kind: 'free', key: 'f6' },
      { kind: 'free', key: 'f7' },
    ];
    binLabels = [
      { tex: 'x_1 = y_1 + 2', note: '先预支 2 球', accent: true },
      { tex: 'x_2 = y_2 + 1', note: '先预支 1 球', accent: true },
      { tex: 'x_3 = y_3', note: '预支 0 球' },
    ];
    captionLeft = '金球锁死预支（共 3 球）· 白球自由分配（剩 7 球）';
    captionRight = '7 球 + 2 板 = 9 位';
  } else {
    tokens = [
      { kind: 'free', key: 'v_f1' },
      { kind: 'bar', key: 'v_bar1' },
      { kind: 'viol', key: 'v1' },
      { kind: 'viol', key: 'v2' },
      { kind: 'viol', key: 'v3' },
      { kind: 'viol', key: 'v4' },
      { kind: 'free', key: 'v_f2' },
      { kind: 'bar', key: 'v_bar2' },
      { kind: 'free', key: 'v_f3' },
    ];
    binLabels = [
      { tex: 'y_1 \\ge 0', note: '自由分' },
      { tex: 'y_2 \\ge 4', note: '违约：再预支 4 球', accent: true },
      { tex: 'y_3 \\ge 0', note: '自由分' },
    ];
    captionLeft = '从 7 球里揪出违约反面：红球硬塞 4 个进 y₂，只剩 3 球';
    captionRight = '3 球 + 2 板 = 5 位';
  }

  const barT = easeOutCubic(prog(frame, barStartF, 16));

  return (
    <div
      style={{
        width: '100%',
        padding: '22px 24px 20px',
        borderRadius: 12,
        border: `1.4px solid ${LAB.ruleStrong}`,
        backgroundColor: 'rgba(243, 239, 231, 0.035)',
        opacity: baseT,
        transform: `translateY(${lerp(16, 0, baseT).toFixed(1)}px)`,
      }}
    >
      {/* Top concise caption */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: LAB.muted }}>
          {captionLeft}
        </span>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 21,
            fontWeight: 700,
            color: mode === 'L3' ? LAB.accent : LAB.gold,
            whiteSpace: 'nowrap',
          }}
        >
          {captionRight}
        </span>
      </div>

      {/* Balls & Bars tactile rail */}
      <div
        style={{
          height: 82,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          borderRadius: 10,
          backgroundColor: 'rgba(11, 12, 15, 0.55)',
          border: `1px solid ${LAB.rule}`,
        }}
      >
        {tokens.map((tok, i) => {
          if (tok.kind === 'bar') {
            return (
              <div
                key={tok.key}
                style={{
                  width: 8,
                  height: 62,
                  borderRadius: 4,
                  backgroundColor: LAB.accent,
                  opacity: barT,
                  transform: `scaleY(${lerp(0.2, 1, barT).toFixed(3)})`,
                  boxShadow: '0 0 0 3px rgba(229, 75, 48, 0.16)',
                }}
              />
            );
          }

          const pop = anticipatePop(frame, enterF + 4 + i * 1.5, 14, {
            alreadyVisible: true,
            dipScale: 0.92,
            overshootScale: 1.07,
            crouchY: 2,
          });
          const isPre = tok.kind === 'pre';
          const isViol = tok.kind === 'viol';
          const size = tokens.length > 10 ? 44 : 48;

          return (
            <div
              key={tok.key}
              style={{
                width: size,
                height: size,
                borderRadius: '50%',
                backgroundColor: isViol
                  ? 'rgba(229, 75, 48, 0.28)'
                  : isPre
                  ? 'rgba(215, 179, 108, 0.28)'
                  : 'rgba(243, 239, 231, 0.14)',
                border: isViol
                  ? `2.5px solid ${LAB.accent}`
                  : isPre
                  ? `2.5px solid ${LAB.gold}`
                  : `2px solid rgba(243, 239, 231, 0.65)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_MONO,
                fontSize: 16,
                fontWeight: 700,
                color: isViol ? LAB.accent : isPre ? LAB.gold : LAB.ink,
                transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
              }}
            >
              {isViol ? '违' : isPre ? '预' : '●'}
            </div>
          );
        })}
      </div>

      {/* 3-bin label strip */}
      <div
        style={{
          marginTop: 16,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 12,
        }}
      >
        {binLabels.map((b, idx) => (
          <div
            key={idx}
            style={{
              padding: '10px 12px',
              borderRadius: 8,
              border: `1px solid ${b.accent ? (mode === 'L3' ? LAB.accent : LAB.gold) : LAB.rule}`,
              backgroundColor: b.accent
                ? mode === 'L3'
                  ? 'rgba(229, 75, 48, 0.10)'
                  : 'rgba(215, 179, 108, 0.10)'
                : 'rgba(243, 239, 231, 0.025)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Tex
              math={b.tex}
              size={25}
              color={b.accent ? (mode === 'L3' ? LAB.accent : LAB.gold) : LAB.ink}
            />
            <span style={{ fontFamily: FONT_SANS, fontSize: 19, color: LAB.muted }}>
              {b.note}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. CORRIDOR TILING VISUALIZER — 1×n Corridor & Tail-Tile Split (Warm Paper)
 * ============================================================================ */

export type TilingMode = 'intro' | 'split' | 'init';

export const CorridorTilingVisualizer: React.FC<{
  frame: number;
  mode: TilingMode;
  enterF?: number;
  caseAF?: number;
  caseBF?: number;
}> = ({ frame, mode, enterF = 0, caseAF = 373, caseBF = 603 }) => {
  const baseT = easeOutQuart(prog(frame, enterF, 18));

  if (mode === 'intro') {
    return (
      <div
        style={{
          width: '100%',
          opacity: baseT,
          transform: `translateY(${lerp(16, 0, baseT).toFixed(1)}px)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        {/* Tile palette */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.35fr',
            gap: 20,
          }}
        >
          {/* 1x1 gray tile */}
          <div
            style={{
              padding: '22px 24px',
              borderRadius: 12,
              backgroundColor: PAPER.card,
              border: `1.2px solid ${PAPER.ruleStrong}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.ink }}>
              <Tex math="1 \times 1" size={28} color={PAPER.ink} /> 方砖 · 1 种颜色
            </div>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 8,
                backgroundColor: '#D2CCC1',
                border: `2.5px solid ${PAPER.muted}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_SANS,
                fontSize: 22,
                fontWeight: 700,
                color: PAPER.ink,
              }}
            >
              灰
            </div>
          </div>

          {/* 1x2 red & gold tiles */}
          <div
            style={{
              padding: '22px 24px',
              borderRadius: 12,
              backgroundColor: PAPER.card,
              border: `1.2px solid ${PAPER.ruleStrong}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PAPER.accent }}>
              <Tex math="1 \times 2" size={28} color={PAPER.accent} /> 长砖 · 2 种颜色
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 144,
                  height: 72,
                  borderRadius: 8,
                  backgroundColor: 'rgba(217, 68, 41, 0.16)',
                  border: `2.5px solid ${PAPER.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  fontWeight: 700,
                  color: PAPER.accent,
                }}
              >
                朱红
              </div>
              <div
                style={{
                  width: 144,
                  height: 72,
                  borderRadius: 8,
                  backgroundColor: 'rgba(184, 139, 59, 0.22)',
                  border: '2.5px solid #9E7428',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_SANS,
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#7A571A',
                }}
              >
                暖金
              </div>
            </div>
          </div>
        </div>

        {/* 1 x n corridor blueprint */}
        <div
          style={{
            padding: '22px 24px',
            borderRadius: 12,
            backgroundColor: PAPER.card,
            border: `1.2px solid ${PAPER.ruleStrong}`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: PAPER.ink }}>
              目标：铺满 <Tex math="1 \times n" size={30} color={PAPER.accent} /> 走廊
            </span>
            <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: PAPER.muted }}>
              方案数记为 <Tex math="a_n" size={28} color={PAPER.ink} />
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(8, minmax(0, 1fr))',
              height: 76,
              border: `2px solid ${PAPER.ink}`,
              borderRadius: 8,
              overflow: 'hidden',
            }}
          >
            {['1', '2', '3', '4', '···', 'n-2', 'n-1', 'n'].map((lbl, idx) => {
              const isTail = idx >= 6;
              return (
                <div
                  key={idx}
                  style={{
                    borderRight: idx < 7 ? `1.5px dashed ${PAPER.ruleStrong}` : 'none',
                    backgroundColor: isTail ? 'rgba(217, 68, 41, 0.08)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    fontWeight: isTail ? 700 : 500,
                    color: isTail ? PAPER.accent : PAPER.muted,
                  }}
                >
                  {lbl}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'split') {
    const tA = easeOutQuart(prog(frame, caseAF, 18));
    const tB = easeOutQuart(prog(frame, caseBF, 18));
    const popA = anticipatePop(frame, caseAF + 12, 16, { alreadyVisible: true, overshootScale: 1.05 });
    const popB = anticipatePop(frame, caseBF + 12, 16, { alreadyVisible: true, overshootScale: 1.05 });

    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* Case A: Last cell is 1x1 gray */}
        <div
          style={{
            padding: '20px 24px',
            borderRadius: 12,
            backgroundColor: PAPER.card,
            border: `1.5px solid ${PAPER.ruleStrong}`,
            opacity: tA,
            transform: `translateY(${lerp(18, 0, tA).toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: PAPER.ink }}>
              情况 A · 末尾贴 <Tex math="1\times 1" size={28} color={PAPER.ink} /> 灰砖（1 色）
            </span>
            <Tex math="1 \times a_{n-1}" size={32} color={PAPER.ink} />
          </div>

          <div style={{ display: 'flex', alignItems: 'stretch', gap: 10, height: 74 }}>
            <div
              style={{
                flex: 7,
                borderRadius: 8,
                border: `2px dashed ${PAPER.ruleStrong}`,
                backgroundColor: 'rgba(23, 23, 23, 0.03)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                前面剩 <Tex math="n - 1" size={26} color={PAPER.ink} /> 格
              </span>
              <Tex math="\Longrightarrow\; a_{n-1}\text{ 种}" size={28} color={PAPER.ink} />
            </div>
            <div
              style={{
                flex: 1.35,
                borderRadius: 8,
                backgroundColor: '#D2CCC1',
                border: `2.5px solid ${PAPER.ink}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${popA.scale.toFixed(4)})`,
              }}
            >
              <span style={{ fontFamily: FONT_SANS, fontSize: 21, fontWeight: 700, color: PAPER.ink }}>
                灰
              </span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: PAPER.muted }}>1×1</span>
            </div>
          </div>
        </div>

        {/* Case B: Last 2 cells are 1x2 red/gold */}
        {frame >= caseBF - 4 && (
          <div
            style={{
              padding: '20px 24px',
              borderRadius: 12,
              backgroundColor: 'rgba(217, 68, 41, 0.055)',
              border: `1.8px solid ${PAPER.accent}`,
              opacity: tB,
              transform: `translateY(${lerp(18, 0, tB).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <span style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: PAPER.ink }}>
                情况 B · 末尾贴 <Tex math="1\times 2" size={28} color={PAPER.accent} /> 长砖（红 / 金 2 色）
              </span>
              <Tex math="2 \times a_{n-2}" size={32} color={PAPER.accent} />
            </div>

            <div style={{ display: 'flex', alignItems: 'stretch', gap: 10, height: 74 }}>
              <div
                style={{
                  flex: 6,
                  borderRadius: 8,
                  border: `2px dashed ${PAPER.ruleStrong}`,
                  backgroundColor: PAPER.card,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: PAPER.muted }}>
                  前面剩 <Tex math="n - 2" size={26} color={PAPER.ink} /> 格
                </span>
                <Tex math="\Longrightarrow\; a_{n-2}\text{ 种}" size={28} color={PAPER.ink} />
              </div>
              <div
                style={{
                  flex: 2.35,
                  borderRadius: 8,
                  backgroundColor: 'rgba(217, 68, 41, 0.16)',
                  border: `2.5px solid ${PAPER.accent}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${popB.scale.toFixed(4)})`,
                }}
              >
                <span style={{ fontFamily: FONT_SANS, fontSize: 21, fontWeight: 700, color: PAPER.accent }}>
                  红 / 金（2 色）
                </span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 15, color: PAPER.muted }}>1×2 长砖</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // mode === 'init': compact side-by-side visual count of a_1 = 1 and a_2 = 3
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1.6fr',
        gap: 18,
        opacity: baseT,
        transform: `translateY(${lerp(12, 0, baseT).toFixed(1)}px)`,
      }}
    >
      {/* n = 1 */}
      <div
        style={{
          padding: '16px 20px',
          borderRadius: 12,
          backgroundColor: PAPER.card,
          border: `1.2px solid ${PAPER.ruleStrong}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: PAPER.muted }}>初值 n = 1</div>
          <div style={{ marginTop: 4 }}>
            <Tex math="a_1 = 1" size={32} color={PAPER.ink} />
          </div>
        </div>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 6,
            backgroundColor: '#D2CCC1',
            border: `2px solid ${PAPER.ink}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_SANS,
            fontSize: 19,
            fontWeight: 700,
          }}
        >
          灰
        </div>
      </div>

      {/* n = 2 */}
      <div
        style={{
          padding: '16px 20px',
          borderRadius: 12,
          backgroundColor: PAPER.card,
          border: `1.2px solid ${PAPER.ruleStrong}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_SANS, fontSize: 20, color: PAPER.muted }}>初值 n = 2</div>
          <div style={{ marginTop: 4 }}>
            <Tex math="a_2 = 1 + 2 = 3" size={30} color={PAPER.accent} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            <div style={{ width: 38, height: 24, borderRadius: 4, backgroundColor: '#D2CCC1', border: `1.5px solid ${PAPER.ink}` }} />
            <div style={{ width: 38, height: 24, borderRadius: 4, backgroundColor: '#D2CCC1', border: `1.5px solid ${PAPER.ink}` }} />
          </div>
          <div style={{ width: 80, height: 24, borderRadius: 4, backgroundColor: 'rgba(217,68,41,0.2)', border: `1.5px solid ${PAPER.accent}` }} />
          <div style={{ width: 80, height: 24, borderRadius: 4, backgroundColor: 'rgba(184,139,59,0.28)', border: '1.5px solid #9E7428' }} />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. CLEAN DERIVATION STEP BOX (Paper / Lab)
 * ============================================================================ */

export const StepBox: React.FC<{
  surface: SurfaceName;
  frame: number;
  enterF: number;
  stepLabel: string;
  math: string;
  mathSize?: number;
  subMath?: string;
  subMathSize?: number;
  note?: string;
  accent?: boolean;
  checkF?: number;
}> = ({
  surface,
  frame,
  enterF,
  stepLabel,
  math,
  mathSize = 33,
  subMath,
  subMathSize = 28,
  note,
  accent = false,
  checkF,
}) => {
  const t = easeOutQuart(prog(frame, enterF, 18));
  if (t <= 0.01) return null;

  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const acc = isPaper ? PAPER.accent : LAB.accent;
  const gold = isPaper ? PAPER.accent : LAB.gold;

  const bg = accent
    ? isPaper
      ? 'rgba(217, 68, 41, 0.075)'
      : 'rgba(229, 75, 48, 0.12)'
    : isPaper
    ? PAPER.card
    : 'rgba(243, 239, 231, 0.04)';

  const border = accent
    ? `2px solid ${acc}`
    : `1.2px solid ${isPaper ? PAPER.ruleStrong : LAB.ruleStrong}`;

  return (
    <div
      style={{
        padding: '18px 24px',
        borderRadius: 12,
        backgroundColor: bg,
        border,
        opacity: t,
        transform: `translateY(${lerp(14, 0, t).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 22,
            fontWeight: 700,
            color: accent ? acc : gold,
          }}
        >
          {stepLabel}
        </span>
        {note && (
          <span style={{ fontFamily: FONT_SANS, fontSize: 21, color: muted }}>
            {note}
          </span>
        )}
      </div>

      <div
        style={{
          marginTop: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <Tex math={math} size={mathSize} color={accent ? acc : ink} />
        {checkF !== undefined && (
          <HandCheck size={36} frame={frame} startF={checkF} durF={12} color={acc} />
        )}
      </div>

      {subMath && (
        <div style={{ marginTop: 10 }}>
          <Tex math={subMath} size={subMathSize} color={muted} />
        </div>
      )}
    </div>
  );
};
