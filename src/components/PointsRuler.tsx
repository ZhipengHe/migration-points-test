import { useId } from 'react';
import { scaleLinear } from 'd3-scale';
import { PASS_MARK } from '../data/pointsTables';
import { useContainerWidth } from '../lib/useContainerWidth';
import styles from './PointsRuler.module.css';

export interface PointsRulerProps {
  oldScore: number;
  newScore: number;
  pendingNewPoints?: number;
  oldCeiling?: number;
  newCeiling?: number;
  maxTag?: string;
  cohortNewScores?: number[];
  maxDomain?: number;
  eligible?: boolean;
  label?: string;
}

export function PointsRuler({
  oldScore,
  newScore,
  pendingNewPoints = 0,
  oldCeiling = 130,
  newCeiling = 180,
  maxTag,
  cohortNewScores = [],
  maxDomain,
  eligible = true,
  label = 'Points scale comparing current law and 1 July 2027',
}: PointsRulerProps) {
  const [containerRef, width] = useContainerWidth(620);
  const patternId = useId().replace(/:/g, '');

  const isNarrow = width < 440;
  const maxPeerScore = cohortNewScores.length > 0 ? Math.max(...cohortNewScores) : 0;
  const ceilingDrivenMax = Math.max(
    140,
    Math.ceil((Math.max(oldCeiling, newCeiling, maxPeerScore) + 15) / 20) * 20,
  );
  const effectiveMax = Math.max(
    maxDomain ?? ceilingDrivenMax,
    Math.ceil((newScore + pendingNewPoints + 20) / 20) * 20,
    Math.ceil((newCeiling + 10) / 20) * 20,
  );

  const labelW = isNarrow ? 74 : 108;
  const padRight = 18;
  const plotLeft = labelW;
  const plotRight = Math.max(plotLeft + 160, width - padRight);
  const x = scaleLinear().domain([0, effectiveMax]).range([plotLeft, plotRight]);

  const tickStep = isNarrow ? 40 : 20;
  const passX = x(PASS_MARK);
  const ticks: number[] = [];
  for (let t = 0; t <= effectiveMax; t += tickStep) {
    ticks.push(t);
  }

  const axisY = 40;
  const oldY = 74;
  const newY = 112;
  const pendingY = 144;
  const hasPending = eligible && pendingNewPoints > 0;
  const svgHeight = hasPending ? 164 : 134;

  const oldX = x(Math.min(effectiveMax, Math.max(0, oldScore)));
  const newX = x(Math.min(effectiveMax, Math.max(0, newScore)));
  const pendingEndX = x(Math.min(effectiveMax, newScore + pendingNewPoints));
  const oldCapX = x(Math.min(effectiveMax, oldCeiling));
  const newCapX = x(Math.min(effectiveMax, newCeiling));

  const connectorColor =
    newScore > oldScore
      ? 'var(--gain-fill)'
      : newScore < oldScore
        ? 'var(--loss-fill)'
        : 'var(--border-strong)';

  // Compute safe pill placement for score badges so no text ever clips or hits vertical lines
  const placeBadge = (cx: number, text: string, preferRight = true) => {
    const pillW = Math.max(30, text.length * 7.2 + 12);
    const fitsRight = cx + 11 + pillW <= width - 4;
    const fitsLeft = cx - 11 - pillW >= plotLeft + 2;
    const onRight = preferRight ? fitsRight || !fitsLeft : !fitsLeft;
    const rectX = onRight ? cx + 10 : cx - 10 - pillW;
    return { rectX, pillW, textX: rectX + pillW / 2 };
  };

  // For Row 1 (current), if score is just left of 65 (e.g. 42..64), place badge to the LEFT so it doesn't cross passX
  const preferOldRight = !(oldScore < PASS_MARK && passX - oldX < 48);
  const oldBadge = placeBadge(oldX, String(oldScore), preferOldRight);
  const newBadge = placeBadge(newX, String(newScore), newX <= plotLeft + (plotRight - plotLeft) * 0.78);

  const pendingText = `+${pendingNewPoints} (to ${newScore + pendingNewPoints})`;
  const pendingBadge = placeBadge(
    pendingEndX,
    pendingText,
    pendingEndX <= plotLeft + (plotRight - plotLeft) * 0.65,
  );
  // If pending badge lands on left, anchor it to newX instead of overlapping the hatched bar
  const pendingRectX =
    pendingEndX <= plotLeft + (plotRight - plotLeft) * 0.65
      ? pendingEndX + 8
      : Math.max(plotLeft + 2, newX - 8 - pendingBadge.pillW);
  const pendingTextX = pendingRectX + pendingBadge.pillW / 2;

  const cohortMin = cohortNewScores.length > 0 ? Math.min(...cohortNewScores) : null;
  const cohortMax = cohortNewScores.length > 0 ? Math.max(...cohortNewScores) : null;

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <svg
        width={width}
        height={svgHeight}
        role="img"
        aria-label={
          eligible
            ? `${label}. Current law: ${oldScore} out of ${oldCeiling} ${maxTag ?? 'max'} (current pass mark ${PASS_MARK}). From 1 July 2027: ${newScore} out of ${newCeiling} ${maxTag ?? 'max'}${
                pendingNewPoints > 0 ? `, plus ${pendingNewPoints} pending points` : ''
              }.`
            : `${label}. Applicant is not eligible because age at invitation is outside 18 to 44.`
        }
        className={styles.svg}
      >
        <defs>
          <pattern
            id={`hatch-${patternId}`}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--pending-stroke)" strokeWidth="2.2" />
          </pattern>
        </defs>

        {/* Top axis */}
        <line
          x1={plotLeft}
          y1={axisY}
          x2={plotRight}
          y2={axisY}
          stroke="var(--border-strong)"
          strokeWidth="1.25"
        />

        {ticks.map((tick) => {
          const tx = x(tick);
          const nearPass = Math.abs(tx - passX) < 16;
          return (
            <g key={tick} transform={`translate(${tx}, ${axisY})`}>
              <line y1={-4} y2={4} stroke="var(--border-strong)" strokeWidth="1" />
              {!nearPass && (
                <text
                  y={-8}
                  textAnchor={tick === 0 ? 'start' : tick === effectiveMax ? 'end' : 'middle'}
                  className={styles.tickLabel}
                >
                  {tick}
                </text>
              )}
            </g>
          );
        })}

        {/* Current pass mark (65): scoped STRICTLY to Row 1 (current law) */}
        <line
          x1={passX}
          y1={20}
          x2={passX}
          y2={oldY + 14}
          stroke="var(--ink)"
          strokeWidth="1.4"
          strokeDasharray="3 3"
          opacity="0.72"
        />
        <rect
          x={passX - 44}
          y={2}
          width={88}
          height={16}
          rx="3"
          fill="var(--ground)"
        />
        <text x={passX} y={13} textAnchor="middle" className={styles.passLabel}>
          65 current min
        </text>

        {eligible ? (
          <>
            {/* Row 1: Current law (track ends at oldCeiling!) */}
            <text x={0} y={oldY + 1} className={styles.rowTitle}>
              Current
            </text>
            <text x={0} y={oldY + 14} className={styles.rowSub}>
              max {oldCeiling}
            </text>

            {/* Sub-65 shaded portion inside Row 1 only */}
            <rect
              x={plotLeft}
              y={oldY - 10}
              width={Math.max(0, passX - plotLeft)}
              height={20}
              rx="2"
              fill="var(--surface)"
            />

            {/* Row 1 track bar ending at oldCeiling */}
            <line
              x1={plotLeft}
              y1={oldY}
              x2={oldCapX}
              y2={oldY}
              stroke="var(--border-strong)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Row 1 ceiling end-cap */}
            <line
              x1={oldCapX}
              y1={oldY - 7}
              x2={oldCapX}
              y2={oldY + 7}
              stroke="var(--ink)"
              strokeWidth="2"
              opacity="0.75"
            />

            {/* Row 2: 1 July 2027 (track ends at newCeiling!) */}
            <text x={0} y={newY + 1} className={styles.rowTitleNew}>
              1 Jul 2027
            </text>
            <text x={0} y={newY + 14} className={styles.rowSub}>
              max {newCeiling}
            </text>

            {/* Row 2 track bar ending at newCeiling */}
            <line
              x1={plotLeft}
              y1={newY}
              x2={newCapX}
              y2={newY}
              stroke="color-mix(in srgb, var(--series-new-fill) 30%, var(--border))"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Row 2 ceiling end-cap */}
            <line
              x1={newCapX}
              y1={newY - 7}
              x2={newCapX}
              y2={newY + 7}
              stroke="var(--series-new-fill)"
              strokeWidth="2"
            />

            {/* 12 reference profiles spread band along Row 2 */}
            {cohortMin !== null && cohortMax !== null && (
              <g opacity="0.7">
                <rect
                  x={x(cohortMin)}
                  y={newY - 3}
                  width={Math.max(2, x(cohortMax) - x(cohortMin))}
                  height={6}
                  rx="3"
                  fill="var(--series-new-fill)"
                  opacity="0.14"
                />
                {cohortNewScores.map((sc, i) => (
                  <circle
                    key={i}
                    cx={x(sc)}
                    cy={newY}
                    r={1.9}
                    fill="var(--series-new-fill)"
                    opacity="0.4"
                  />
                ))}
              </g>
            )}

            {/* Vertical step guide + directional shift bar (Teal-Green up, Crimson down) */}
            <line
              x1={oldX}
              y1={oldY}
              x2={oldX}
              y2={newY}
              stroke="var(--border-strong)"
              strokeWidth="1.25"
              strokeDasharray="2 2"
              className={styles.motionEl}
            />
            <line
              x1={oldX}
              y1={newY}
              x2={newX}
              y2={newY}
              stroke={connectorColor}
              strokeWidth="4.5"
              strokeLinecap="round"
              className={styles.motionEl}
            />

            {/* Current law hollow ink marker + opaque pill label */}
            <circle
              cx={oldX}
              cy={oldY}
              r={6.5}
              fill="var(--ground)"
              stroke="var(--ink)"
              strokeWidth="2.5"
              className={styles.motionEl}
            />
            <rect
              x={oldBadge.rectX}
              y={oldY - 10}
              width={oldBadge.pillW}
              height={20}
              rx="4"
              fill="var(--ground)"
              stroke="var(--border)"
              strokeWidth="1"
            />
            <text x={oldBadge.textX} y={oldY + 4} textAnchor="middle" className={styles.oldMarkerLabel}>
              {oldScore}
            </text>

            {/* 1 July 2027 filled Ocean Blue marker + opaque pill label */}
            <circle
              cx={newX}
              cy={newY}
              r={7.2}
              fill="var(--series-new-fill)"
              stroke="var(--ground)"
              strokeWidth="2"
              className={styles.motionEl}
            />
            <rect
              x={newBadge.rectX}
              y={newY - 10}
              width={newBadge.pillW}
              height={20}
              rx="4"
              fill="var(--series-new-tint)"
              stroke="color-mix(in srgb, var(--series-new-fill) 38%, var(--border))"
              strokeWidth="1"
            />
            <text x={newBadge.textX} y={newY + 4} textAnchor="middle" className={styles.newMarkerLabel}>
              {newScore}
            </text>

            {/* Row 3: Pending hatched extension (if any) */}
            {hasPending && (
              <g>
                <text x={0} y={pendingY + 4} className={styles.rowSubStrong}>
                  Pending
                </text>
                <rect
                  x={Math.min(newX, pendingEndX)}
                  y={pendingY - 6}
                  width={Math.max(6, Math.abs(pendingEndX - newX))}
                  height={12}
                  fill={`url(#hatch-${patternId})`}
                  stroke="var(--pending-stroke)"
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                  rx="2"
                  className={styles.motionEl}
                />
                <rect
                  x={pendingRectX}
                  y={pendingY - 10}
                  width={pendingBadge.pillW}
                  height={20}
                  rx="4"
                  fill="var(--ground)"
                />
                <text x={pendingTextX} y={pendingY + 4} textAnchor="middle" className={styles.pendingLabel}>
                  {pendingText}
                </text>
              </g>
            )}
          </>
        ) : (
          <text x={plotLeft} y={oldY + 4} className={styles.ineligibleText}>
            Age outside 18 to 44: not eligible under either table
          </text>
        )}
      </svg>
    </div>
  );
}
