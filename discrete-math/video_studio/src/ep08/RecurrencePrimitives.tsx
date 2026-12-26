import React from 'react';
import { Tex } from '../ep01/MathPrimitives';
import { FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCheck, HandOval, HandStrike } from '../vibe/Primitives';

/**
 * Hero recurrence equation bar with an animated editorial shutter
 * that covers the RHS (2^n) and swaps it to 0 when demonstrating homogeneous mode.
 */
export const EquationTransformPlate: React.FC<{
  surface: SurfaceName;
  frame: number;
  maskStartF?: number;
  showRightAccent?: boolean;
  style?: React.CSSProperties;
}> = ({ surface, frame, maskStartF, showRightAccent = false, style }) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const cardBg = isPaper ? PAPER.card : 'rgba(243, 239, 231, 0.04)';
  const border = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;

  const maskT = maskStartF !== undefined ? easeOutQuart(prog(frame, maskStartF, 18)) : 0;
  const masked = maskStartF !== undefined && frame >= maskStartF;

  return (
    <div
      style={{
        padding: '26px 32px',
        borderRadius: 16,
        backgroundColor: cardBg,
        border: `1.5px solid ${showRightAccent ? accent : border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        ...style,
      }}
    >
      <Tex math="H(n) - 4H(n-1) + 4H(n-2) =" size={42} color={ink} />

      <div
        style={{
          position: 'relative',
          minWidth: 88,
          height: 66,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Original 2^n */}
        <div
          style={{
            opacity: masked ? Math.max(0, 1 - maskT * 1.4) : 1,
            transform: `scale(${lerp(1, 0.84, maskT).toFixed(3)})`,
          }}
        >
          <Tex math="2^n" size={46} color={showRightAccent ? accent : ink} />
        </div>

        {/* Homogeneous 0 shutter overlay */}
        {maskStartF !== undefined && maskT > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 12,
              backgroundColor: isPaper
                ? 'rgba(217, 68, 41, 0.12)'
                : 'rgba(229, 75, 48, 0.20)',
              border: `2px solid ${accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: maskT,
              transform: `translateY(${lerp(-18, 0, maskT).toFixed(1)}px)`,
            }}
          >
            <Tex math="0" size={46} color={accent} />
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 3-column visual substitution row: H(n)->x^2, H(n-1)->x, H(n-2)->1.
 */
export const SubstitutionMappingRow: React.FC<{
  frame: number;
  startFrames: [number, number, number];
  style?: React.CSSProperties;
}> = ({ frame, startFrames, style }) => {
  const cols = [
    { src: 'H(n)', dst: 'x^2', coeff: '1', startF: startFrames[0] },
    { src: 'H(n-1)', dst: 'x', coeff: '-4', startF: startFrames[1] },
    { src: 'H(n-2)', dst: '1', coeff: '+4', startF: startFrames[2] },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: 18,
        ...style,
      }}
    >
      {cols.map((c) => {
        const t = easeOutQuart(prog(frame, c.startF, 16));
        const pop = anticipatePop(frame, c.startF + 6, 14, {
          alreadyVisible: true,
          dipScale: 0.94,
          overshootScale: 1.06,
          crouchY: 3,
        });
        return (
          <div
            key={c.src}
            style={{
              padding: '20px 14px',
              borderRadius: 14,
              backgroundColor: 'rgba(243, 239, 231, 0.04)',
              border: `1.5px solid ${t > 0.5 ? LAB.ruleStrong : LAB.rule}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              opacity: t,
              transform: `translateY(${lerp(16, 0, t).toFixed(1)}px)`,
            }}
          >
            <Tex math={c.src} size={34} color={LAB.muted} />
            <svg width={24} height={28} viewBox="0 0 24 28">
              <path
                d="M 12 2 L 12 22 M 6 16 L 12 23 L 18 16"
                fill="none"
                stroke={LAB.accent}
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div style={{ transform: `scale(${pop.scale.toFixed(4)})` }}>
              <Tex math={c.dst} size={46} color={LAB.gold} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Editorial Collision Radar Bar: compares homogeneous characteristic root q
 * against RHS base beta, clearly signaling "No Collision" vs "e-fold Collision Alarm".
 */
export const CollisionRadarBar: React.FC<{
  surface: SurfaceName;
  frame: number;
  rootTitle: string;
  rootTex: string;
  rhsTitle: string;
  rhsTex: string;
  collided: boolean;
  verdictTitle: string;
  verdictTex?: string;
  leftF: number;
  rightF: number;
  verdictF: number;
  style?: React.CSSProperties;
}> = ({
  surface,
  frame,
  rootTitle,
  rootTex,
  rhsTitle,
  rhsTex,
  collided,
  verdictTitle,
  verdictTex,
  leftF,
  rightF,
  verdictF,
  style,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const cardBg = isPaper ? PAPER.card : 'rgba(243, 239, 231, 0.04)';
  const rule = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;

  const tL = easeOutQuart(prog(frame, leftF, 16));
  const tR = easeOutQuart(prog(frame, rightF, 16));
  const tV = easeOutQuart(prog(frame, verdictF, 16));
  const popV = anticipatePop(frame, verdictF, 16, {
    alreadyVisible: true,
    dipScale: 0.94,
    overshootScale: 1.06,
    crouchY: 3,
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, ...style }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {/* Left: Homogeneous characteristic root */}
        <div
          style={{
            padding: '20px 22px',
            borderRadius: 14,
            backgroundColor: cardBg,
            border: `1.5px solid ${collided && frame >= verdictF ? accent : rule}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            opacity: tL,
            transform: `translateY(${lerp(14, 0, tL).toFixed(1)}px)`,
          }}
        >
          <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 600, color: muted }}>
            {rootTitle}
          </span>
          <Tex math={rootTex} size={42} color={isPaper ? PAPER.ink : LAB.gold} />
        </div>

        {/* Center VS operator */}
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 32,
            fontWeight: 700,
            color: collided && frame >= verdictF ? accent : muted,
            opacity: Math.min(tL, tR),
          }}
        >
          {collided ? '=' : '≠'}
        </div>

        {/* Right: RHS base */}
        <div
          style={{
            padding: '20px 22px',
            borderRadius: 14,
            backgroundColor: cardBg,
            border: `1.5px solid ${collided && frame >= verdictF ? accent : rule}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            opacity: tR,
            transform: `translateY(${lerp(14, 0, tR).toFixed(1)}px)`,
          }}
        >
          <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 600, color: muted }}>
            {rhsTitle}
          </span>
          <Tex math={rhsTex} size={42} color={collided ? accent : ink} />
        </div>
      </div>

      {/* Verdict banner */}
      {frame >= verdictF - 2 && (
        <div
          style={{
            position: 'relative',
            padding: '18px 26px',
            borderRadius: 14,
            backgroundColor: collided
              ? isPaper
                ? 'rgba(217, 68, 41, 0.10)'
                : 'rgba(229, 75, 48, 0.16)'
              : isPaper
              ? 'rgba(23, 23, 23, 0.05)'
              : 'rgba(243, 239, 231, 0.06)',
            border: collided ? `2px solid ${accent}` : `1.5px solid ${rule}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            opacity: tV,
            transform: `scale(${popV.scale.toFixed(4)})`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 31,
                fontWeight: 700,
                color: collided ? accent : ink,
              }}
            >
              {verdictTitle}
            </span>
            {!collided && (
              <HandCheck size={30} frame={frame} startF={verdictF + 6} durF={10} color={accent} />
            )}
          </div>
          {verdictTex && (
            <div style={{ position: 'relative', padding: '2px 10px' }}>
              <Tex math={verdictTex} size={34} color={collided ? accent : ink} />
              {collided && (
                <HandOval
                  width={136}
                  height={62}
                  frame={frame}
                  startF={verdictF + 8}
                  durF={16}
                  color={accent}
                  strokeWidth={3.8}
                  style={{ position: 'absolute', left: -12, top: -8 }}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Column-aligned polynomial expansion & cancellation grid for s04_collision:
 *   4A n^2
 * - 8A (n-1)^2 = -8A n^2 + 16A n -  8A
 * + 4A (n-2)^2 = +4A n^2 - 16A n + 16A
 * -------------------------------------
 * Sum:              0       0    + 8A  = 4
 */
export const TermCancelGrid: React.FC<{
  frame: number;
  enterF: number;
  cancelN2F: number;
  cancelNF: number;
  remainF: number;
  style?: React.CSSProperties;
}> = ({ frame, enterF, cancelN2F, cancelNF, remainF, style }) => {
  const t0 = easeOutQuart(prog(frame, enterF, 16));
  const t1 = easeOutQuart(prog(frame, enterF + 10, 16));
  const t2 = easeOutQuart(prog(frame, enterF + 20, 16));
  const tSum = easeOutCubic(prog(frame, cancelN2F - 8, 14));
  const remainPop = anticipatePop(frame, remainF, 14, {
    alreadyVisible: true,
    dipScale: 0.94,
    overshootScale: 1.07,
    crouchY: 2,
  });

  const rows = [
    {
      label: '4An^2',
      c2: '+4A n^2',
      c1: '',
      c0: '',
      op: t0,
    },
    {
      label: '-8A(n-1)^2',
      c2: '-8A n^2',
      c1: '+16A n',
      c0: '-8A',
      op: t1,
    },
    {
      label: '+4A(n-2)^2',
      c2: '+4A n^2',
      c1: '-16A n',
      c0: '+16A',
      op: t2,
    },
  ];

  const colGrid: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '230px 1fr 1fr 1fr',
    alignItems: 'center',
    gap: 10,
  };

  return (
    <div
      style={{
        padding: '22px 24px',
        borderRadius: 16,
        backgroundColor: 'rgba(243, 239, 231, 0.04)',
        border: `1.5px solid ${LAB.ruleStrong}`,
        ...style,
      }}
    >
      {/* Column headers */}
      <div
        style={{
          ...colGrid,
          paddingBottom: 12,
          borderBottom: `1px solid ${LAB.rule}`,
          fontFamily: FONT_SANS,
          fontSize: 21,
          fontWeight: 600,
          color: LAB.muted,
          opacity: t0,
        }}
      >
        <span>逐项展开</span>
        <span style={{ textAlign: 'center' }}>
          <Tex math="n^2" size={24} color={LAB.muted} /> 项
        </span>
        <span style={{ textAlign: 'center' }}>
          <Tex math="n" size={24} color={LAB.muted} /> 项
        </span>
        <span style={{ textAlign: 'center', color: LAB.gold }}>常数项</span>
      </div>

      {/* Three expanded rows */}
      <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {rows.map((r) => (
          <div key={r.label} style={{ ...colGrid, opacity: r.op }}>
            <div>
              <Tex math={r.label} size={27} color={LAB.muted} />
            </div>
            <div style={{ textAlign: 'center', opacity: frame >= cancelN2F + 10 ? 0.42 : 1 }}>
              <Tex math={r.c2} size={30} color={LAB.ink} />
            </div>
            <div style={{ textAlign: 'center', opacity: frame >= cancelNF + 10 ? 0.42 : 1 }}>
              {r.c1 ? <Tex math={r.c1} size={30} color={LAB.ink} /> : <span style={{ color: LAB.soft }}>—</span>}
            </div>
            <div style={{ textAlign: 'center' }}>
              {r.c0 ? <Tex math={r.c0} size={30} color={LAB.gold} /> : <span style={{ color: LAB.soft }}>—</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Sum / Cancellation row */}
      <div
        style={{
          ...colGrid,
          marginTop: 18,
          paddingTop: 16,
          borderTop: `1.5px solid ${LAB.ruleStrong}`,
          opacity: tSum,
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: LAB.ink }}>
          竖向合并：
        </span>

        {/* n^2 sum = 0 struck through */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Tex math="0 \cdot n^2" size={30} color={LAB.muted} />
          <HandStrike
            width={118}
            frame={frame}
            startF={cancelN2F}
            durF={12}
            color={LAB.accent}
            strokeWidth={4.2}
            style={{ position: 'absolute', top: -1 }}
          />
        </div>

        {/* n sum = 0 struck through */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Tex math="0 \cdot n" size={30} color={LAB.muted} />
          <HandStrike
            width={106}
            frame={frame}
            startF={cancelNF}
            durF={12}
            color={LAB.accent}
            strokeWidth={4.2}
            style={{ position: 'absolute', top: -1 }}
          />
        </div>

        {/* Constant sum = +8A */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            transform: `scale(${remainPop.scale.toFixed(4)})`,
          }}
        >
          <Tex math="+8A" size={38} color={frame >= remainF ? LAB.accent : LAB.gold} />
        </div>
      </div>
    </div>
  );
};
