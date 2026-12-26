import React from 'react';
import { FONT_MONO, FONT_SANS, FONT_SERIF, LAB, PAPER, SurfaceName } from '../vibe/tokens';
import { anticipatePop, easeOutCubic, easeOutQuart, lerp, prog } from '../vibe/motion';
import { HandCheck, HandCross } from '../vibe/Primitives';
import { Tex } from '../ep01/MathPrimitives';

/* ============================================================================
 * 1. 2x2 DIAGONAL / IDENTITY MATRIX VISUALIZER
 * Reused across Scene 3 (Unary P, Q mismatch) & Scene 4 (Binary R(x,y): x=y).
 * ============================================================================ */
export interface DiagonalMatrix2x2Props {
  surface: SurfaceName;
  frame: number;
  enterF: number;
  cornerTex?: string;
  colLabelsTex: [string, string];
  rowLabelsTex: [string, string];
  cells: [[0 | 1, 0 | 1], [0 | 1, 0 | 1]];
  cellRevealF: [[number, number], [number, number]];
  highlightMode?: 'none' | 'diagonal' | 'rows' | 'cols';
  highlightStartF?: number;
  cellSubTex?: [[string, string], [string, string]];
  compact?: boolean;
}

export const DiagonalMatrix2x2: React.FC<DiagonalMatrix2x2Props> = ({
  surface,
  frame,
  enterF,
  cornerTex,
  colLabelsTex,
  rowLabelsTex,
  cells,
  cellRevealF,
  highlightMode = 'none',
  highlightStartF = 0,
  cellSubTex,
  compact = false,
}) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const soft = isPaper ? PAPER.soft : LAB.soft;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;
  const cardBg = isPaper ? PAPER.card : LAB.card;

  const baseT = easeOutQuart(prog(frame, enterF, 18));
  const hlT = easeOutCubic(prog(frame, highlightStartF, 16));
  const cellH = compact ? 104 : 124;
  const digitSize = compact ? 54 : 64;

  return (
    <div
      style={{
        width: '100%',
        opacity: baseT,
        transform: `translateY(${lerp(18, 0, baseT).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          position: 'relative',
          padding: compact ? '20px 26px 24px' : '24px 30px 28px',
          borderRadius: 14,
          backgroundColor: cardBg,
          border: `1.5px solid ${rule}`,
          boxShadow: isPaper
            ? '0 12px 32px rgba(23, 23, 23, 0.055)'
            : '0 16px 40px rgba(0, 0, 0, 0.42)',
        }}
      >
        {/* Grid: 1 label col + 2 data cols */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '190px 1fr 1fr',
            gap: compact ? 12 : 16,
            alignItems: 'center',
          }}
        >
          {/* Header Row */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 42 }}>
            {cornerTex && <Tex math={cornerTex} size={28} color={muted} />}
          </div>
          {colLabelsTex.map((cTex, ci) => {
            const colActive = highlightMode === 'cols' && hlT > 0.05;
            return (
              <div
                key={`col-${ci}`}
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: 44,
                  borderRadius: 8,
                  backgroundColor: colActive
                    ? isPaper
                      ? 'rgba(217, 68, 41, 0.08)'
                      : 'rgba(215, 179, 108, 0.14)'
                    : 'transparent',
                }}
              >
                <Tex
                  math={cTex}
                  size={compact ? 30 : 34}
                  color={colActive ? (isPaper ? accent : LAB.gold) : ink}
                />
              </div>
            );
          })}

          {/* 2 Data Rows */}
          {[0, 1].map((ri) => {
            const rowActive = highlightMode === 'rows' && hlT > 0.05;
            return (
              <React.Fragment key={`row-${ri}`}>
                {/* Row label */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: cellH,
                    borderRadius: 10,
                    backgroundColor: rowActive
                      ? isPaper
                        ? 'rgba(217, 68, 41, 0.08)'
                        : 'rgba(229, 75, 48, 0.14)'
                      : 'transparent',
                  }}
                >
                  <Tex
                    math={rowLabelsTex[ri]}
                    size={compact ? 34 : 38}
                    color={rowActive ? accent : ink}
                  />
                </div>

                {/* Row cells */}
                {[0, 1].map((ci) => {
                  const val = cells[ri][ci];
                  const revF = cellRevealF[ri][ci];
                  const revealed = frame >= revF;
                  const pop = anticipatePop(frame, revF, 14, {
                    alreadyVisible: true,
                    dipScale: 0.93,
                    overshootScale: 1.07,
                    crouchY: 3,
                  });

                  const isDiag = ri === ci;
                  const isAccentCell =
                    revealed &&
                    val === 1 &&
                    (highlightMode === 'diagonal' || highlightMode === 'rows' || highlightMode === 'none');
                  const isColZeroAlert = revealed && val === 0 && highlightMode === 'cols' && hlT > 0.05;

                  const cellBg = isColZeroAlert
                    ? isPaper
                      ? 'rgba(217, 68, 41, 0.10)'
                      : 'rgba(229, 75, 48, 0.16)'
                    : isAccentCell
                    ? isPaper
                      ? `rgba(217, 68, 41, ${(highlightMode === 'diagonal' ? 0.10 + 0.08 * hlT : 0.12).toFixed(3)})`
                      : `rgba(229, 75, 48, ${(highlightMode === 'diagonal' ? 0.16 + 0.08 * hlT : 0.20).toFixed(3)})`
                    : isPaper
                    ? 'rgba(23, 23, 23, 0.035)'
                    : 'rgba(243, 239, 231, 0.045)';

                  const cellBorder = isColZeroAlert
                    ? `2px dashed ${accent}`
                    : isAccentCell
                    ? `2.5px solid ${accent}`
                    : `1.5px solid ${rule}`;

                  return (
                    <div
                      key={`cell-${ri}-${ci}`}
                      style={{
                        position: 'relative',
                        height: cellH,
                        borderRadius: 12,
                        backgroundColor: cellBg,
                        border: cellBorder,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                        transform: `translateY(${pop.y.toFixed(1)}px) scale(${pop.scale.toFixed(4)})`,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: digitSize,
                          fontWeight: 700,
                          lineHeight: 1,
                          color: !revealed
                            ? soft
                            : isColZeroAlert
                            ? accent
                            : isAccentCell
                            ? accent
                            : muted,
                          opacity: !revealed ? 0.28 : val === 1 || isColZeroAlert ? 1 : 0.62,
                        }}
                      >
                        {revealed ? val : '?'}
                      </div>
                      {cellSubTex && (
                        <div style={{ opacity: revealed ? 0.86 : 0.32 }}>
                          <Tex
                            math={cellSubTex[ri][ci]}
                            size={compact ? 20 : 22}
                            color={isAccentCell && isDiag ? accent : muted}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. QUANTIFIER EXPANSION CARD (Scene 2: Universal vs Existential)
 * ============================================================================ */
export const QuantExpandCard: React.FC<{
  frame: number;
  enterF: number;
  expandF: number;
  tag: string;
  humanMeaning: string;
  formulaTex: string;
  expandedTex: string;
  opLabel: string;
  accentOp?: boolean;
}> = ({
  frame,
  enterF,
  expandF,
  tag,
  humanMeaning,
  formulaTex,
  expandedTex,
  opLabel,
  accentOp = true,
}) => {
  const t = easeOutQuart(prog(frame, enterF, 18));
  const expT = easeOutCubic(prog(frame, expandF, 16));
  const pop = anticipatePop(frame, expandF, 14, {
    alreadyVisible: true,
    dipScale: 0.95,
    overshootScale: 1.05,
    crouchY: 3,
  });

  return (
    <div
      style={{
        width: '100%',
        padding: '28px 34px',
        borderRadius: 14,
        backgroundColor: LAB.card,
        border: `1.5px solid ${expT > 0.5 ? LAB.accent : LAB.ruleStrong}`,
        opacity: t,
        transform: `translateY(${lerp(22, 0, t).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 28,
              fontWeight: 700,
              color: LAB.gold,
            }}
          >
            {tag}
          </span>
          <span
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 34,
              fontWeight: 700,
              color: LAB.ink,
            }}
          >
            = 「{humanMeaning}」
          </span>
        </div>
        <span
          style={{
            fontFamily: FONT_SANS,
            fontSize: 24,
            fontWeight: 700,
            color: accentOp ? LAB.accent : LAB.gold,
            opacity: expT,
          }}
        >
          {opLabel}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          paddingTop: 14,
          borderTop: `1px solid ${LAB.rule}`,
        }}
      >
        <Tex math={formulaTex} size={50} color={LAB.ink} />
        <div style={{ opacity: expT }}>
          <Tex math="\Longleftrightarrow" size={40} color={LAB.muted} />
        </div>
        <div
          style={{
            opacity: expT,
            transform: `scale(${pop.scale.toFixed(4)}) translateY(${pop.y.toFixed(1)}px)`,
          }}
        >
          <Tex math={expandedTex} size={52} color={LAB.accent} />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. REDUCTIO 9-STEP PROOF TABLE ROW (Scene 5)
 * ============================================================================ */
export interface ReductioRowSpec {
  step: number;
  stepCircle: string;
  formulaTex: string;
  reason: string;
  enterF: number;
  kind?: 'assumed' | 'premise' | 'derived' | 'contradiction';
}

export const ReductioProofRow: React.FC<{
  row: ReductioRowSpec;
  frame: number;
  isLatest: boolean;
}> = ({ row, frame, isLatest }) => {
  const t = easeOutQuart(prog(frame, row.enterF, 14));
  if (t <= 0.01) return null;

  const isContra = row.kind === 'contradiction';
  const isAssumed = row.kind === 'assumed';
  const isDerived = row.kind === 'derived';

  const bg = isContra
    ? 'rgba(217, 68, 41, 0.14)'
    : isAssumed
    ? 'rgba(217, 68, 41, 0.06)'
    : isLatest
    ? 'rgba(23, 23, 23, 0.045)'
    : PAPER.card;

  const borderLeft = isContra
    ? `5px solid ${PAPER.accent}`
    : isAssumed
    ? `4px solid ${PAPER.accent}`
    : isDerived
    ? `3px solid ${PAPER.ink}`
    : `1px solid ${PAPER.rule}`;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '64px 290px 1fr',
        alignItems: 'center',
        padding: '10px 20px',
        minHeight: 58,
        borderRadius: 8,
        backgroundColor: bg,
        border: isContra ? `1.5px solid ${PAPER.accent}` : `1px solid ${PAPER.rule}`,
        borderLeft,
        opacity: t,
        transform: `translateY(${lerp(12, 0, t).toFixed(1)}px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 28,
          fontWeight: 700,
          color: isContra || isAssumed ? PAPER.accent : PAPER.muted,
        }}
      >
        {row.stepCircle}
      </div>

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Tex
          math={row.formulaTex}
          size={isContra ? 38 : 34}
          color={isContra || isAssumed ? PAPER.accent : PAPER.ink}
        />
      </div>

      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: 25,
          fontWeight: isContra || isAssumed || isDerived ? 700 : 500,
          color: isContra ? PAPER.accent : isDerived || isAssumed ? PAPER.ink : PAPER.muted,
          textAlign: 'right',
          whiteSpace: 'nowrap',
        }}
      >
        {row.reason}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. COMPACT VERDICT BADGE (Truth value 1 / 0 + HandCheck / HandCross)
 * ============================================================================ */
export const TruthVerdictCard: React.FC<{
  surface: SurfaceName;
  frame: number;
  enterF: number;
  markF: number;
  label: string;
  formulaTex: string;
  meaning: string;
  truthVal: 0 | 1;
}> = ({ surface, frame, enterF, markF, label, formulaTex, meaning, truthVal }) => {
  const isPaper = surface === 'paper';
  const ink = isPaper ? PAPER.ink : LAB.ink;
  const muted = isPaper ? PAPER.muted : LAB.muted;
  const accent = isPaper ? PAPER.accent : LAB.accent;
  const rule = isPaper ? PAPER.ruleStrong : LAB.ruleStrong;
  const cardBg = isPaper ? PAPER.card : LAB.card;

  const t = easeOutQuart(prog(frame, enterF, 16));
  const isTrue = truthVal === 1;

  return (
    <div
      style={{
        flex: 1,
        padding: '22px 24px',
        borderRadius: 12,
        backgroundColor: cardBg,
        border: `1.5px solid ${frame >= markF ? (isTrue ? (isPaper ? ink : LAB.gold) : accent) : rule}`,
        opacity: t,
        transform: `translateY(${lerp(18, 0, t).toFixed(1)}px)`,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: FONT_SANS, fontSize: 23, fontWeight: 700, color: muted }}>
          {label}
        </span>
        {isTrue ? (
          <HandCheck size={34} frame={frame} startF={markF} color={isPaper ? PAPER.ink : LAB.gold} />
        ) : (
          <HandCross size={32} frame={frame} startF={markF} color={accent} />
        )}
      </div>
      <div>
        <Tex math={formulaTex} size={36} color={ink} />
      </div>
      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: 24,
          fontWeight: 500,
          color: muted,
          lineHeight: 1.35,
        }}
      >
        {meaning}
      </div>
      <div
        style={{
          marginTop: 4,
          paddingTop: 10,
          borderTop: `1px solid ${isPaper ? PAPER.rule : LAB.rule}`,
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontFamily: FONT_SANS, fontSize: 22, color: muted }}>真值</span>
        <Tex
          math={`= ${truthVal}`}
          size={40}
          color={isTrue ? (isPaper ? PAPER.ink : LAB.gold) : accent}
        />
      </div>
    </div>
  );
};
