import React from 'react';
import { Tex } from '../ep01/MathPrimitives';
import { FONT_MONO, FONT_SANS, FONT_SERIF, LAB } from '../vibe/tokens';
import {
  anticipatePop,
  clamp01,
  easeInOutCubic,
  easeInOutQuart,
  easeOutCubic,
  easeOutQuart,
  lerp,
  prog,
} from '../vibe/motion';
import { HandCheck, HandCross, HandOval } from '../vibe/Primitives';

/* ============================================================================
 * 1. UNIVERSE DUAL-ZONE DIAGRAM ("全总个体域：大学生 + 一只猫")
 * ============================================================================ */

export type DualZoneMode =
  | 'intro'
  | 'all_wrong'
  | 'all_right'
  | 'exists_wrong'
  | 'exists_right';

const StudentGlyph: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 112,
}) => (
  <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
    {/* Minimalist head */}
    <circle cx="60" cy="30" r="15" stroke={color} strokeWidth="2.8" />
    {/* Minimalist shoulders */}
    <path
      d="M 32 74 C 32 56, 44 49, 60 49 C 76 49, 88 56, 88 74"
      stroke={color}
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    {/* Open laptop silhouette in front */}
    <path
      d="M 30 76 L 90 76 L 98 100 L 22 100 Z"
      stroke={color}
      strokeWidth="2.6"
      strokeLinejoin="round"
      fill="rgba(243, 239, 231, 0.04)"
    />
    {/* Minimal code chevrons < /> */}
    <path
      d="M 52 84 L 46 89 L 52 94 M 68 84 L 74 89 L 68 94 M 62 83 L 58 95"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CatGlyph: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 112,
}) => (
  <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
    {/* Minimalist geometric cat head with pointed ears */}
    <path
      d="M 34 48 L 36 22 L 50 36 C 56 34, 64 34, 70 36 L 84 22 L 86 48 C 89 60, 82 74, 60 74 C 38 74, 31 60, 34 48 Z"
      stroke={color}
      strokeWidth="2.8"
      strokeLinejoin="round"
      fill="rgba(243, 239, 231, 0.03)"
    />
    {/* Eyes */}
    <circle cx="49" cy="52" r="2.6" fill={color} />
    <circle cx="71" cy="52" r="2.6" fill={color} />
    {/* Nose & mouth */}
    <path
      d="M 57 58 L 63 58 L 60 62 Z"
      fill={color}
    />
    {/* Whiskers */}
    <path
      d="M 22 54 L 36 56 M 21 62 L 36 61 M 84 56 L 98 54 M 84 61 L 99 62"
      stroke={color}
      strokeWidth="2.0"
      strokeLinecap="round"
      opacity={0.85}
    />
    {/* Sitting body & curled tail */}
    <path
      d="M 42 74 C 38 86, 38 98, 44 102 L 76 102 C 82 98, 82 86, 78 74"
      stroke={color}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      d="M 79 98 C 94 98, 102 88, 98 76 C 95 69, 89 70, 89 76"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

export const UniverseDualZone: React.FC<{
  frame: number;
  enterStartF: number;
  studentRevealF: number;
  catRevealF: number;
  mode: DualZoneMode;
  modeStartF: number;
}> = ({
  frame,
  enterStartF,
  studentRevealF,
  catRevealF,
  mode,
  modeStartF,
}) => {
  const boxT = easeOutQuart(prog(frame, enterStartF, 20));
  const stuT = easeOutCubic(prog(frame, studentRevealF, 16));
  const catT = easeOutCubic(prog(frame, catRevealF, 16));
  const modeT = easeOutCubic(prog(frame, modeStartF, 16));

  const stuHighlightGold = mode === 'all_right' || mode === 'exists_right';
  const catWarnRed = mode === 'all_wrong' || mode === 'exists_wrong';
  const catDimmed = mode === 'all_right' || mode === 'exists_right';

  const stuColor = stuHighlightGold ? LAB.gold : LAB.ink;
  const catColor = catWarnRed ? LAB.accent : catDimmed ? LAB.soft : LAB.ink;

  const stuBg = stuHighlightGold
    ? 'rgba(215, 179, 108, 0.09)'
    : 'rgba(243, 239, 231, 0.025)';
  const catBg = catWarnRed
    ? 'rgba(229, 75, 48, 0.13)'
    : 'rgba(243, 239, 231, 0.02)';

  const stuBorder = stuHighlightGold
    ? `2px solid ${LAB.gold}`
    : `1px solid ${LAB.ruleStrong}`;
  const catBorder = catWarnRed
    ? `2px solid ${LAB.accent}`
    : `1px solid ${LAB.rule}`;

  return (
    <div
      style={{
        width: '100%',
        opacity: boxT,
        transform: `translateY(${lerp(18, 0, boxT).toFixed(1)}px)`,
      }}
    >
      {/* Outer Universal Domain Frame */}
      <div
        style={{
          position: 'relative',
          border: `1.5px solid ${LAB.ruleStrong}`,
          borderRadius: 16,
          padding: '28px 26px 26px',
          backgroundColor: 'rgba(243, 239, 231, 0.02)',
        }}
      >
        {/* Top Domain Label */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 25,
                fontWeight: 600,
                color: LAB.ink,
                letterSpacing: '0.02em',
              }}
            >
              全总个体域
            </span>
            <Tex math="D" size={28} color={LAB.gold} />
          </div>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 22,
              color: LAB.muted,
            }}
          >
            宇宙万物装同一个框
          </span>
        </div>

        {/* Two Clean Zones: Student (Left) | Cat (Right) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
          }}
        >
          {/* LEFT ZONE: STUDENT */}
          <div
            style={{
              position: 'relative',
              borderRadius: 12,
              border: stuBorder,
              backgroundColor: stuBg,
              padding: '24px 18px 22px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: stuT,
              transform: `translateY(${lerp(12, 0, stuT).toFixed(1)}px)`,
            }}
          >
            <div style={{ position: 'relative' }}>
              <StudentGlyph color={stuColor} size={108} />
              {mode === 'exists_right' && (
                <div
                  style={{
                    position: 'absolute',
                    left: -18,
                    top: -12,
                    pointerEvents: 'none',
                  }}
                >
                  <HandOval
                    width={144}
                    height={132}
                    frame={frame}
                    startF={modeStartF + 6}
                    durF={18}
                    color={LAB.gold}
                    strokeWidth={4.2}
                  />
                </div>
              )}
            </div>

            <div
              style={{
                marginTop: 10,
                fontFamily: FONT_SERIF,
                fontSize: 34,
                fontWeight: 700,
                color: stuColor,
              }}
            >
              大学生
            </div>

            <div style={{ marginTop: 8 }}>
              <Tex math="S(x) = 1" size={26} color={stuHighlightGold ? LAB.gold : LAB.muted} />
            </div>

            {/* Dynamic Status Line under Student */}
            <div
              style={{
                marginTop: 14,
                minHeight: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                opacity: mode === 'intro' ? 0.65 : modeT,
              }}
            >
              {mode === 'intro' && (
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                  可能满足 <Tex math="P(x)" size={24} color={LAB.ink} />
                </span>
              )}
              {mode === 'all_wrong' && (
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                  大学生：过关
                </span>
              )}
              {mode === 'all_right' && (
                <>
                  <Tex math="1 \to 1 = 1" size={25} color={LAB.gold} />
                  <HandCheck size={28} frame={frame} startF={modeStartF + 10} durF={10} color={LAB.gold} />
                </>
              )}
              {mode === 'exists_wrong' && (
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                  哪怕都不会编程…
                </span>
              )}
              {mode === 'exists_right' && (
                <>
                  <Tex math="1 \land 1 = 1" size={25} color={LAB.gold} />
                  <HandCheck size={28} frame={frame} startF={modeStartF + 12} durF={10} color={LAB.gold} />
                </>
              )}
            </div>
          </div>

          {/* RIGHT ZONE: CAT */}
          <div
            style={{
              position: 'relative',
              borderRadius: 12,
              border: catBorder,
              backgroundColor: catBg,
              padding: '24px 18px 22px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              opacity: catT * (catDimmed ? 0.45 : 1),
              transform: `translateY(${lerp(12, 0, catT).toFixed(1)}px)`,
            }}
          >
            <div style={{ position: 'relative' }}>
              <CatGlyph color={catColor} size={108} />
              {catWarnRed && (
                <div
                  style={{
                    position: 'absolute',
                    right: -22,
                    top: -6,
                    pointerEvents: 'none',
                  }}
                >
                  <HandCross
                    size={54}
                    frame={frame}
                    startF={modeStartF + 26}
                    durF={12}
                    color={LAB.accent}
                    strokeWidth={5.4}
                  />
                </div>
              )}
            </div>

            <div
              style={{
                marginTop: 10,
                fontFamily: FONT_SERIF,
                fontSize: 34,
                fontWeight: 700,
                color: catColor,
              }}
            >
              一只猫
            </div>

            <div style={{ marginTop: 8 }}>
              <Tex math="S(x) = 0" size={26} color={catWarnRed ? LAB.accent : LAB.muted} />
            </div>

            {/* Dynamic Status Line under Cat */}
            <div
              style={{
                marginTop: 14,
                minHeight: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                opacity: mode === 'intro' ? 0.65 : modeT,
              }}
            >
              {mode === 'intro' && (
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                  既非学生也不会编程
                </span>
              )}
              {mode === 'all_wrong' && (
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: LAB.accent }}>
                  被迫当大学生 → 必假！
                </span>
              )}
              {mode === 'all_right' && (
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                  前件假 · 跳过不管
                </span>
              )}
              {mode === 'exists_wrong' && (
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: LAB.accent }}>
                  <Tex math="0 \to 0 = 1" size={24} color={LAB.accent} /> 自动真！
                </span>
              )}
              {mode === 'exists_right' && (
                <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                  <Tex math="0 \land 0 = 0" size={24} color={LAB.soft} /> 排除
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. NEGATION FLIP-SWITCH GATE (¬ crossing ∀x / ∃x mechanical flip)
 * ============================================================================ */

const SingleFlipTrack: React.FC<{
  frame: number;
  enterF: number;
  flipStartF: number;
  fromQuantTex: '\\forall x' | '\\exists x';
  toQuantTex: '\\exists x' | '\\forall x';
  equivTex: string;
  label: React.ReactNode;
}> = ({
  frame,
  enterF,
  flipStartF,
  fromQuantTex,
  toQuantTex,
  equivTex,
  label,
}) => {
  const enterT = easeOutQuart(prog(frame, enterF, 18));
  // ¬ glides across from left of quantifier (x=156) to right of quantifier (x=428) over 38 frames
  const glideT = easeInOutQuart(prog(frame, flipStartF, 38));
  const negX = lerp(156, 428, glideT);

  // Quantifier flips at midpoint (flipStartF + 12 .. flipStartF + 30)
  const flipP = prog(frame, flipStartF + 12, 18);
  const flipped = flipP >= 0.5;
  const flipAngle =
    flipP < 0.5
      ? lerp(0, 90, easeInOutCubic(flipP * 2))
      : lerp(-90, 0, easeInOutCubic((flipP - 0.5) * 2));
  const flipPop = flipped
    ? anticipatePop(frame, flipStartF + 21, 14, {
        alreadyVisible: true,
        dipScale: 0.96,
        overshootScale: 1.07,
        crouchY: 2,
      })
    : { scale: 1, y: 0 };

  const eqT = easeOutCubic(prog(frame, flipStartF + 30, 16));

  return (
    <div
      style={{
        opacity: enterT,
        transform: `translateY(${lerp(18, 0, enterT).toFixed(1)}px)`,
        paddingBottom: 34,
        borderBottom: `1px solid ${LAB.rule}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 26, fontWeight: 600, color: LAB.muted }}>
          {label}
        </span>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
            color: flipped ? LAB.gold : LAB.soft,
          }}
        >
          {flipped ? '已翻转 ✓' : '待穿过 →'}
        </span>
      </div>

      {/* Physical Switch Rail */}
      <div
        style={{
          position: 'relative',
          height: 118,
          borderRadius: 14,
          border: `1px solid ${flipped ? 'rgba(215,179,108,0.34)' : LAB.ruleStrong}`,
          backgroundColor: 'rgba(243, 239, 231, 0.025)',
        }}
      >
        {/* Subtle horizontal rail track behind sliding switch only (stops cleanly before A(x)) */}
        <div
          style={{
            position: 'absolute',
            left: 140,
            width: 368,
            top: '50%',
            height: 2,
            backgroundColor: LAB.ruleStrong,
            transform: 'translateY(-50%)',
            zIndex: 1,
          }}
        />

        {/* Animated sliding ¬ token (opaque dark plate so rail never cuts through symbol) */}
        <div
          style={{
            position: 'absolute',
            left: negX,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 66,
            height: 66,
            borderRadius: 12,
            backgroundColor: '#251415',
            border: `2.2px solid ${LAB.accent}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 5,
          }}
        >
          <Tex math="\neg" size={48} color={LAB.accent} />
        </div>

        {/* Center 3D Flip Quantifier Gate (opaque plate so rail never cuts through symbol) */}
        <div
          style={{
            position: 'absolute',
            left: 274,
            top: '50%',
            transform: `translateY(-50%) perspective(520px) rotateX(${flipAngle.toFixed(
              1
            )}deg) scale(${flipPop.scale.toFixed(4)})`,
            width: 112,
            height: 82,
            borderRadius: 12,
            backgroundColor: flipped ? '#211D15' : '#16181F',
            border: flipped
              ? `2px solid ${LAB.gold}`
              : `1.5px solid ${LAB.ruleStrong}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 3,
          }}
        >
          <Tex
            math={flipped ? toQuantTex : fromQuantTex}
            size={50}
            color={flipped ? LAB.gold : LAB.ink}
          />
        </div>

        {/* Fixed predicate A(x) */}
        <div
          style={{
            position: 'absolute',
            left: 526,
            top: '50%',
            transform: 'translateY(-50%)',
          }}
        >
          <Tex math="A(x)" size={54} color={LAB.ink} />
        </div>
      </div>

      {/* Centered KaTeX Equivalence Lock-In Below Rail */}
      <div
        style={{
          marginTop: 22,
          display: 'flex',
          justifyContent: 'center',
          opacity: eqT,
          transform: `translateY(${lerp(8, 0, eqT).toFixed(1)}px)`,
        }}
      >
        <Tex math={equivTex} size={42} color={LAB.gold} />
      </div>
    </div>
  );
};

export const NegationFlipGate: React.FC<{
  frame: number;
  track1EnterF: number;
  track1FlipF: number;
  track2EnterF: number;
  track2FlipF: number;
}> = ({
  frame,
  track1EnterF,
  track1FlipF,
  track2EnterF,
  track2FlipF,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 38 }}>
      <SingleFlipTrack
        frame={frame}
        enterF={track1EnterF}
        flipStartF={track1FlipF}
        fromQuantTex="\forall x"
        toQuantTex="\exists x"
        equivTex="\neg\forall x\,A(x) \iff \exists x\,\neg A(x)"
        label={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            开关 1：<Tex math="\neg" size={28} color={LAB.accent} /> 向右穿过{' '}
            <Tex math="\forall x" size={28} color={LAB.ink} />，翻成{' '}
            <Tex math="\exists x" size={28} color={LAB.gold} />
          </span>
        }
      />
      <SingleFlipTrack
        frame={frame}
        enterF={track2EnterF}
        flipStartF={track2FlipF}
        fromQuantTex="\exists x"
        toQuantTex="\forall x"
        equivTex="\neg\exists x\,A(x) \iff \forall x\,\neg A(x)"
        label={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            开关 2：<Tex math="\neg" size={28} color={LAB.accent} /> 向右穿过{' '}
            <Tex math="\exists x" size={28} color={LAB.ink} />，翻成{' '}
            <Tex math="\forall x" size={28} color={LAB.gold} />
          </span>
        }
      />
    </div>
  );
};

/* ============================================================================
 * 3. SCOPE CAGE DIAGRAM (Variable Capture Trap & Safe Rename)
 * ============================================================================ */

export const ScopeCageDiagram: React.FC<{
  frame: number;
  origEnterF: number;
  boundTagF: number;
  freeTagF: number;
  wrongEnterF: number;
  wrongCrossF: number;
  renameEnterF: number;
  pullEnterF: number;
  checkF: number;
}> = ({
  frame,
  origEnterF,
  boundTagF,
  freeTagF,
  wrongEnterF,
  wrongCrossF,
  renameEnterF,
  pullEnterF,
  checkF,
}) => {
  const origT = easeOutQuart(prog(frame, origEnterF, 18));
  const boundT = easeOutCubic(prog(frame, boundTagF, 14));
  const freeT = easeOutCubic(prog(frame, freeTagF, 14));
  const wrongT = easeOutQuart(prog(frame, wrongEnterF, 18));
  const renameT = easeOutQuart(prog(frame, renameEnterF, 18));
  const pullT = easeOutQuart(prog(frame, pullEnterF, 18));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
      {/* ROW 1: Original Formula with Scope Cage */}
      <div
        style={{
          opacity: origT,
          transform: `translateY(${lerp(16, 0, origT).toFixed(1)}px)`,
          paddingBottom: 30,
          borderBottom: `1px solid ${LAB.rule}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            marginTop: 8,
          }}
        >
          {/* Bound x inside gold scope cage */}
          <div
            style={{
              position: 'relative',
              padding: '16px 26px',
              borderRadius: 12,
              border:
                boundT > 0.05
                  ? `2px dashed ${LAB.gold}`
                  : `1px solid transparent`,
              backgroundColor:
                boundT > 0.05
                  ? 'rgba(215, 179, 108, 0.09)'
                  : 'transparent',
            }}
          >
            <Tex math="\forall x\,F(x)" size={52} color={boundT > 0.05 ? LAB.gold : LAB.ink} />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: -34,
                textAlign: 'center',
                fontFamily: FONT_SANS,
                fontSize: 22,
                fontWeight: 600,
                color: LAB.gold,
                opacity: boundT,
                whiteSpace: 'nowrap',
              }}
            >
              约束变元 <Tex math="x" size={24} color={LAB.gold} />（笼内）
            </div>
          </div>

          <Tex math="\lor" size={44} color={LAB.muted} />

          {/* Free x outside scope cage */}
          <div
            style={{
              position: 'relative',
              padding: '16px 22px',
              borderRadius: 12,
              border:
                freeT > 0.05
                  ? `1.5px solid ${LAB.ruleStrong}`
                  : `1px solid transparent`,
            }}
          >
            <Tex math="G(x)" size={52} color={LAB.ink} />
            <div
              style={{
                position: 'absolute',
                left: -20,
                right: -20,
                bottom: -34,
                textAlign: 'center',
                fontFamily: FONT_SANS,
                fontSize: 22,
                fontWeight: 600,
                color: LAB.muted,
                opacity: freeT,
                whiteSpace: 'nowrap',
              }}
            >
              自由变元 <Tex math="x" size={24} color={LAB.muted} />（笼外）
            </div>
          </div>
        </div>
        <div style={{ height: 28 }} />
      </div>

      {/* ROW 2: WRONG Naive Pull -> Captures Free x */}
      {frame >= wrongEnterF && (
        <div
          style={{
            opacity: wrongT,
            transform: `translateY(${lerp(16, 0, wrongT).toFixed(1)}px)`,
            paddingBottom: 30,
            borderBottom: `1px solid ${LAB.rule}`,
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
            <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.accent }}>
              直接硬提（错！）
            </span>
            <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.accent }}>
              右边自由 <Tex math="x" size={26} color={LAB.accent} /> 被误抓进笼子！
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 26px',
              borderRadius: 12,
              border: `2px dashed ${LAB.accent}`,
              backgroundColor: 'rgba(229, 75, 48, 0.11)',
            }}
          >
            <Tex math="\forall x\,\bigl(F(x) \lor G({\color{#E54B30} x})\bigr)" size={48} color={LAB.ink} />
            <HandCross
              size={48}
              frame={frame}
              startF={wrongCrossF}
              durF={12}
              color={LAB.accent}
              strokeWidth={5.2}
            />
          </div>
        </div>
      )}

      {/* ROW 3: CORRECT Rename Bound x -> u, then Pull */}
      {frame >= renameEnterF && (
        <div
          style={{
            opacity: renameT,
            transform: `translateY(${lerp(16, 0, renameT).toFixed(1)}px)`,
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
            <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.gold }}>
              正确做法：先换名再提前
            </span>
            <span style={{ fontFamily: FONT_SANS, fontSize: 23, color: LAB.muted }}>
              左约束 <Tex math="x \mapsto u" size={26} color={LAB.gold} />
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              padding: '18px 26px',
              borderRadius: 12,
              border: `2px solid ${LAB.gold}`,
              backgroundColor: 'rgba(215, 179, 108, 0.09)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Tex math="\forall {\color{#D7B36C} u}\,F({\color{#D7B36C} u}) \;\lor\; G(x)" size={42} color={LAB.muted} />
              <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: LAB.muted }}>
                ① 改名避撞
              </span>
            </div>

            {frame >= pullEnterF && (
              <div
                style={{
                  paddingTop: 16,
                  borderTop: `1px solid ${LAB.rule}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: pullT,
                  transform: `translateY(${lerp(10, 0, pullT).toFixed(1)}px)`,
                }}
              >
                <Tex math="\forall {\color{#D7B36C} u}\,\bigl(F({\color{#D7B36C} u}) \lor G(x)\bigr)" size={48} color={LAB.ink} />
                <HandCheck
                  size={44}
                  frame={frame}
                  startF={checkF}
                  durF={12}
                  color={LAB.gold}
                  strokeWidth={5.2}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
