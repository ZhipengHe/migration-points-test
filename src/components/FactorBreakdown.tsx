import { useId, useState } from 'react';
import { scaleLinear } from 'd3-scale';
import type { ScoreResult } from '../lib/scoring';
import { useContainerWidth } from '../lib/useContainerWidth';
import styles from './FactorBreakdown.module.css';

interface FactorBreakdownProps {
  result: ScoreResult;
  embedded?: boolean;
}

interface WaterfallStep {
  id: string;
  label: string;
  start: number;
  end: number;
  value: number;
  kind: 'start' | 'gain' | 'loss' | 'total' | 'pending';
}

function waterfallLabel(id: string, fallback: string): string {
  switch (id) {
    case 'specialist_education':
      return 'Specialist STEM';
    case 'professional_year':
      return 'Professional Year';
    case 'community_language':
      return 'Community language';
    case 'regional_study':
      return 'Regional study';
    case 'australian_study':
      return 'Australian study';
    case 'work':
      return 'Skilled work';
    case 'partner':
      return 'Partner / single';
    case 'priority_skills':
      return 'Priority skills';
    case 'nomination':
      return 'State / 491 nom.';
    default:
      return fallback;
  }
}

export function FactorBreakdown({ result, embedded = false }: FactorBreakdownProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [chartRef, width] = useContainerWidth(760);
  const patternId = useId().replace(/:/g, '');

  const steps: WaterfallStep[] = [];
  if (result.eligible) {
    steps.push({
      id: 'start',
      label: 'Current total',
      start: 0,
      end: result.oldTotal,
      value: result.oldTotal,
      kind: 'start',
    });

    let running = result.oldTotal;
    for (const line of result.lines) {
      if (line.delta === 0) continue;
      const next = running + line.delta;
      steps.push({
        id: line.id,
        label: waterfallLabel(line.id, line.label),
        start: running,
        end: next,
        value: line.delta,
        kind: line.delta > 0 ? 'gain' : 'loss',
      });
      running = next;
    }

    steps.push({
      id: 'end',
      label: '1 Jul 2027 total',
      start: 0,
      end: result.newTotal,
      value: result.newTotal,
      kind: 'total',
    });

    if (result.pendingNewPoints > 0) {
      steps.push({
        id: 'pending',
        label: 'Pending items',
        start: result.newTotal,
        end: result.newTotalWithPending,
        value: result.pendingNewPoints,
        kind: 'pending',
      });
    }
  }

  const maxVal = Math.max(
    140,
    result.oldTotal,
    result.newTotalWithPending,
    ...steps.map((s) => Math.max(s.start, s.end)),
  );
  const domainMax = Math.ceil((maxVal + 15) / 20) * 20;

  const isCompact = width < 520;
  const labelWidth = isCompact ? 132 : 168;
  const rightPad = 56;
  const plotWidth = Math.max(140, width - labelWidth - rightPad);
  const rowHeight = 36;
  const topPad = 26;
  const svgHeight = topPad + steps.length * rowHeight + 14;

  const x = scaleLinear().domain([0, domainMax]).range([labelWidth, labelWidth + plotWidth]);
  const tickStep = isCompact ? 40 : 20;
  const ticks: number[] = [];
  for (let t = 0; t <= domainMax; t += tickStep) ticks.push(t);

  return (
    <section
      id={embedded ? undefined : 'breakdown'}
      className={embedded ? styles.embedded : styles.card}
      aria-labelledby="breakdown-heading"
    >
      {!embedded && (
        <div className={styles.sectionHead}>
          <h2 id="breakdown-heading" className={styles.heading}>
            Where your point change comes from
          </h2>
        </div>
      )}
      {embedded && <h3 id="breakdown-heading" className="srOnly">Factor breakdown</h3>}

      {result.eligible && (
        <div className={styles.waterfallBlock}>
          <div className={styles.svgContainer} ref={chartRef}>
              <svg
                width={width}
                height={svgHeight}
                role="img"
                aria-label={`Waterfall chart from ${result.oldTotal} current points to ${result.newTotal} confirmed points from 1 July 2027.`}
                className={styles.svg}
              >
                <defs>
                  <pattern
                    id={`wf-hatch-${patternId}`}
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <line x1="0" y1="0" x2="0" y2="6" stroke="var(--pending-stroke)" strokeWidth="2.2" />
                  </pattern>
                </defs>

                {ticks.map((t) => (
                  <g key={t} transform={`translate(${x(t)}, 0)`}>
                    <line y1={topPad - 4} y2={svgHeight - 10} stroke="var(--border)" strokeWidth="1" />
                    <text y={15} textAnchor="middle" className={styles.tickText}>
                      {t}
                    </text>
                  </g>
                ))}

                {steps.map((s, idx) => {
                  const y = topPad + idx * rowHeight;
                  const barTop = y + 7;
                  const barH = 22;
                  const x1 = x(Math.min(s.start, s.end));
                  const x2 = x(Math.max(s.start, s.end));
                  const barW = Math.max(3, x2 - x1);

                  const prev = idx > 0 ? steps[idx - 1] : null;
                  const connectorX =
                    prev && s.kind !== 'total' && s.kind !== 'start' ? x(prev.end) : null;

                  let fill = 'var(--gain-fill)';
                  let stroke = 'none';
                  let strokeDash: string | undefined;
                  let valClass = styles.valPositive;
                  let displayVal = s.value > 0 ? `+${s.value}` : String(s.value);

                  if (s.kind === 'start') {
                    fill = 'var(--ground)';
                    stroke = 'var(--ink)';
                    valClass = styles.valNeutral;
                    displayVal = String(s.value);
                  } else if (s.kind === 'loss') {
                    fill = 'var(--loss-fill)';
                    valClass = styles.valNegative;
                  } else if (s.kind === 'total') {
                    fill = 'var(--series-new-fill)';
                    valClass = styles.valTotal;
                    displayVal = String(s.value);
                  } else if (s.kind === 'pending') {
                    fill = `url(#wf-hatch-${patternId})`;
                    stroke = 'var(--pending-stroke)';
                    strokeDash = '3 2';
                    valClass = styles.valNeutral;
                    displayVal = `+${s.value}`;
                  }

                  const isHovered = hoveredId === s.id;

                  return (
                    <g
                      key={s.id}
                      onMouseEnter={() => setHoveredId(s.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      style={{ cursor: s.kind === 'gain' || s.kind === 'loss' ? 'pointer' : 'default' }}
                    >
                      {isHovered && (
                        <rect
                          x={0}
                          y={y + 1}
                          width={width}
                          height={rowHeight - 2}
                          rx="4"
                          fill="var(--surface)"
                        />
                      )}
                      {connectorX !== null && (
                        <line
                          x1={connectorX}
                          y1={y - 7}
                          x2={connectorX}
                          y2={barTop}
                          stroke="var(--border-strong)"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                      )}
                      <text
                        x={labelWidth - 12}
                        y={barTop + 15}
                        textAnchor="end"
                        className={
                          s.kind === 'start' || s.kind === 'total' || isHovered
                            ? styles.rowLabelStrong
                            : styles.rowLabel
                        }
                      >
                        {s.label}
                      </text>
                      <rect
                        x={x1}
                        y={barTop}
                        width={barW}
                        height={barH}
                        rx="3"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={stroke === 'none' ? 0 : 2}
                        strokeDasharray={strokeDash}
                      />
                      <text x={x2 + 8} y={barTop + 15} className={valClass}>
                        {displayVal}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
        </div>
      )}

      {/* Factor breakdown table */}
      <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Your factor-by-factor score breakdown">
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Factor</th>
              <th scope="col" className={styles.numCol}>
                Current law
              </th>
              <th scope="col" className={styles.numCol}>
                From 1 Jul 2027
              </th>
              <th scope="col" className={styles.numCol}>
                Change
              </th>
              <th scope="col" className={styles.refCol}>
                Regulation item
              </th>
            </tr>
          </thead>
          <tbody>
            {result.lines.map((line) => {
              const deltaText =
                line.isPending && line.pendingNewPoints > 0 && line.delta === 0
                  ? `+${line.pendingNewPoints} pending`
                  : line.delta > 0
                    ? `+${line.delta}`
                    : String(line.delta);
              const deltaClass =
                line.isPending && line.delta === 0
                  ? 'deltaZero'
                  : line.delta > 0
                    ? 'deltaPositive'
                    : line.delta < 0
                      ? 'deltaNegative'
                      : 'deltaZero';

              return (
                <tr
                  key={line.id}
                  className={hoveredId === line.id ? styles.hoveredRow : undefined}
                  onMouseEnter={() => setHoveredId(line.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <th scope="row" className={styles.rowHead}>
                    <span className={styles.factorName}>
                      {line.label}
                      {line.isPending && (
                        <>
                          {' '}
                          <span className="pendingBadge">pending</span>
                        </>
                      )}
                    </span>
                    <span className={styles.factorDetail}>{line.detail}</span>
                  </th>
                  <td className={`${styles.numCol} tabular`}>{line.oldPoints}</td>
                  <td className={`${styles.numCol} seriesNewText`}>
                    {line.newPoints}
                    {line.pendingNewPoints > 0 && (
                      <span className={styles.pendingInline}> (+{line.pendingNewPoints})</span>
                    )}
                  </td>
                  <td className={`${styles.numCol} ${deltaClass}`}>{deltaText}</td>
                  <td className={styles.refCol}>
                    {line.newRef.item ? (
                      <a href={line.newRef.url} target="_blank" rel="noreferrer" className="itemLink">
                        {line.newRef.item}
                      </a>
                    ) : (
                      <span className={styles.noneItem}>{line.isRemoved ? 'Removed' : '0 pts in 2027'}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className={styles.totalRow}>
              <th scope="row">Confirmed total</th>
              <td className={`${styles.numCol} tabular`}>{result.oldTotal}</td>
              <td className={`${styles.numCol} seriesNewText`}>
                {result.newTotal}
                {result.pendingNewPoints > 0 && (
                  <span className={styles.pendingInline}> (+{result.pendingNewPoints})</span>
                )}
              </td>
              <td
                className={`${styles.numCol} ${
                  result.delta > 0 ? 'deltaPositive' : result.delta < 0 ? 'deltaNegative' : 'deltaZero'
                }`}
              >
                {result.delta > 0 ? `+${result.delta}` : result.delta}
              </td>
              <td className={styles.refCol}>
                <a
                  href="https://www.legislation.gov.au/F2026L01742/asmade/text"
                  target="_blank"
                  rel="noreferrer"
                  className="itemLink"
                >
                  Sch 6D
                </a>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
