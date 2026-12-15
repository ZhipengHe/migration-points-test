import { useMemo, useState } from 'react';
import { scaleLinear } from 'd3-scale';
import { area, curveStepAfter, line } from 'd3-shape';
import { AGE_BANDS } from '../data/pointsTables';
import { getAgeCurveSeries, scoreAge, type AgeCurvePoint } from '../lib/scoring';
import { useContainerWidth } from '../lib/useContainerWidth';
import styles from './AgeStepChart.module.css';

interface AgeStepChartProps {
  userAge: number;
}

export function AgeStepChart({ userAge }: AgeStepChartProps) {
  const [showTable, setShowTable] = useState(false);
  const [hoverAge, setHoverAge] = useState<number | null>(null);
  const [containerRef, width] = useContainerWidth(760);

  const series = useMemo(() => {
    const pts = getAgeCurveSeries();
    return [...pts, { age: 45, oldPoints: 0, newPoints: 0, delta: 0 }];
  }, []);

  const inspectedAge = hoverAge ?? Math.max(18, Math.min(45, userAge));
  const inspectedEval = scoreAge(inspectedAge);
  const inspectedDelta = inspectedEval.newPoints - inspectedEval.oldPoints;

  const isNarrow = width < 480;
  const padLeft = 36;
  const padRight = isNarrow ? 18 : 26;
  const padTop = 52;
  const padBottom = 34;
  const height = 316;

  const x = scaleLinear()
    .domain([18, 45])
    .range([padLeft, Math.max(padLeft + 180, width - padRight)]);
  const y = scaleLinear()
    .domain([0, 44])
    .range([height - padBottom, padTop]);

  const oldLinePath = useMemo(
    () =>
      line<AgeCurvePoint>()
        .x((d) => x(d.age))
        .y((d) => y(d.oldPoints))
        .curve(curveStepAfter)(series) ?? '',
    [series, x, y],
  );

  const newLinePath = useMemo(
    () =>
      line<AgeCurvePoint>()
        .x((d) => x(d.age))
        .y((d) => y(d.newPoints))
        .curve(curveStepAfter)(series) ?? '',
    [series, x, y],
  );

  const gainAreaPath = useMemo(
    () =>
      area<AgeCurvePoint>()
        .x((d) => x(d.age))
        .y0((d) => y(d.oldPoints))
        .y1((d) => y(Math.max(d.oldPoints, d.newPoints)))
        .curve(curveStepAfter)(series) ?? '',
    [series, x, y],
  );

  const lossAreaPath = useMemo(
    () =>
      area<AgeCurvePoint>()
        .x((d) => x(d.age))
        .y0((d) => y(d.oldPoints))
        .y1((d) => y(Math.min(d.oldPoints, d.newPoints)))
        .curve(curveStepAfter)(series) ?? '',
    [series, x, y],
  );

  const xTicks = isNarrow
    ? [18, 25, 30, 35, 40, 45]
    : width < 660
      ? [18, 21, 25, 30, 34, 37, 40, 42, 45]
      : [18, 21, 25, 30, 34, 37, 40, 42, 44, 45];
  const yTicks = [0, 10, 20, 30, 40];
  const showUserMarker = userAge >= 18 && userAge <= 45;
  const userX = showUserMarker ? x(userAge + 0.5 > 45 ? 45 : userAge + 0.5) : 0;
  const userPillW = 62;
  const userPillX = Math.max(padLeft, Math.min(width - padRight - userPillW, userX - userPillW / 2));

  const handlePointer = (clientX: number, svgEl: SVGSVGElement) => {
    const rect = svgEl.getBoundingClientRect();
    const rawAge = Math.floor(x.invert(clientX - rect.left));
    setHoverAge(Math.max(18, Math.min(45, rawAge)));
  };

  // Helper to render crisp callout pills backed by var(--ground) AFTER vertical guides so zero line cuts text
  const renderCallout = (
    cx: number,
    cy: number,
    text: string,
    tone: 'series' | 'ink' | 'loss',
    anchor: 'middle' | 'start' | 'end' = 'middle',
  ) => {
    const pillW = Math.ceil(text.length * 6.5 + 12);
    const pillH = 18;
    const rawRectX =
      anchor === 'middle' ? cx - pillW / 2 : anchor === 'start' ? cx : cx - pillW;
    const rectX = Math.max(padLeft + 2, Math.min(width - padRight - pillW - 2, rawRectX));
    const rectY = cy - pillH + 4;
    const textX = rectX + pillW / 2;
    const cls =
      tone === 'series'
        ? styles.annotSeries
        : tone === 'loss'
          ? styles.annotLoss
          : styles.annotText;

    return (
      <g>
        <rect
          x={rectX}
          y={rectY}
          width={pillW}
          height={pillH}
          rx="3"
          fill="var(--ground)"
          stroke="var(--border)"
          strokeWidth="0.75"
          opacity="0.96"
        />
        <text x={textX} y={rectY + 13} textAnchor="middle" className={cls}>
          {text}
        </text>
      </g>
    );
  };

  return (
    <section id="age-curve" className={styles.card} aria-labelledby="age-chart-heading">
      <div className={styles.head}>
        <div>
          <h2 id="age-chart-heading" className={styles.heading}>
            The age cliff (18 to 45)
          </h2>
        </div>
        <button
          type="button"
          className={`${styles.toggleBtn} noPrint`}
          onClick={() => setShowTable((v) => !v)}
          aria-expanded={showTable}
        >
          {showTable ? 'Show as chart' : 'Show as table'}
        </button>
      </div>

      {/* Clean HTML visual key + live interactive hover readout */}
      {!showTable && (
        <>
          <div className={styles.legend} aria-hidden="true">
            <span className={styles.legItem}>
              <span className={styles.legNewLine} /> 1 Jul 2027
            </span>
            <span className={styles.legItem}>
              <span className={styles.legOldLine} /> Current law
            </span>
            <span className={styles.legItem}>
              <span className={styles.legGainBox} /> Gain (18–33)
            </span>
            <span className={styles.legItem}>
              <span className={styles.legLossBox} /> Cut (34–44)
            </span>
          </div>

          <div className={styles.readoutBar}>
            <div className={styles.readoutLeft}>
              <strong>
                Age {inspectedAge}
                {inspectedAge === userAge ? ' (your age)' : ''}
              </strong>
              {inspectedEval.eligible ? (
                <span>
                  {inspectedEval.newRef.item ? `Item ${inspectedEval.newRef.item}` : 'No points item (0 pts)'}
                </span>
              ) : (
                <span className="deltaNegative">Not eligible under either table</span>
              )}
            </div>
            {inspectedEval.eligible && (
              <div className={`${styles.readoutRight} tabular`}>
                <span>Current: {inspectedEval.oldPoints}</span>
                <span>
                  1 Jul 2027: <strong className="seriesNewText">{inspectedEval.newPoints}</strong>
                </span>
                <span
                  className={
                    inspectedDelta > 0 ? 'deltaPositive' : inspectedDelta < 0 ? 'deltaNegative' : 'deltaZero'
                  }
                >
                  ({inspectedDelta > 0 ? `+${inspectedDelta}` : inspectedDelta} pts)
                </span>
              </div>
            )}
          </div>
        </>
      )}

      {showTable ? (
        <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Age points table">
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Age band</th>
                <th scope="col" className={styles.numCol}>
                  Current
                </th>
                <th scope="col" className={styles.numCol}>
                  1 Jul 2027
                </th>
                <th scope="col" className={styles.numCol}>
                  Change
                </th>
                <th scope="col" className={styles.numCol}>
                  New item
                </th>
              </tr>
            </thead>
            <tbody>
              {AGE_BANDS.map((b) => {
                const d = b.newPoints - b.oldPoints;
                return (
                  <tr key={b.id}>
                    <th scope="row">{b.label}</th>
                    <td className={`${styles.numCol} tabular`}>{b.oldPoints}</td>
                    <td className={`${styles.numCol} seriesNewText`}>{b.newPoints}</td>
                    <td
                      className={`${styles.numCol} ${
                        d > 0 ? 'deltaPositive' : d < 0 ? 'deltaNegative' : 'deltaZero'
                      }`}
                    >
                      {d > 0 ? `+${d}` : d}
                    </td>
                    <td className={styles.numCol}>
                      {b.newRef.item ? (
                        <a href={b.newRef.url} target="_blank" rel="noreferrer" className="itemLink">
                          {b.newRef.item}
                        </a>
                      ) : (
                        'None'
                      )}
                    </td>
                  </tr>
                );
              })}
              <tr>
                <th scope="row">45+</th>
                <td className={styles.numCol}>Not eligible</td>
                <td className={styles.numCol}>Not eligible</td>
                <td className={styles.numCol}>0</td>
                <td className={styles.numCol}>None</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.chartWrap} ref={containerRef}>
          <svg
            width={width}
            height={height}
            role="img"
            aria-label="Step chart of age points from 18 to 45 comparing current law and 1 July 2027."
            className={styles.svg}
            onMouseMove={(e) => handlePointer(e.clientX, e.currentTarget)}
            onMouseLeave={() => setHoverAge(null)}
            onClick={(e) => handlePointer(e.clientX, e.currentTarget)}
          >
            {/* Horizontal grid lines */}
            {yTicks.map((t) => (
              <g key={t} transform={`translate(0, ${y(t)})`}>
                <line x1={padLeft} x2={width - padRight} stroke="var(--border)" strokeWidth="1" />
                <text x={padLeft - 8} y={4} textAnchor="end" className={styles.axisText}>
                  {t}
                </text>
              </g>
            ))}

            {/* Shaded gain (18-33) and cut (34-44) regions */}
            <path d={gainAreaPath} fill="var(--gain-fill)" opacity="0.18" />
            <path d={lossAreaPath} fill="var(--loss-fill)" opacity="0.22" />

            {/* User age vertical guide (drawn BEHIND curves and callout pills!) */}
            {showUserMarker && (
              <g>
                <line
                  x1={userX}
                  y1={24}
                  x2={userX}
                  y2={height - padBottom}
                  stroke="var(--series-new-fill)"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  opacity="0.8"
                />
                <rect
                  x={userPillX}
                  y={4}
                  width={userPillW}
                  height={20}
                  rx="10"
                  fill="var(--series-new-tint)"
                  stroke="var(--series-new-fill)"
                  strokeWidth="1.2"
                />
                <text
                  x={userPillX + userPillW / 2}
                  y={17.5}
                  textAnchor="middle"
                  className={styles.userAgeLabel}
                >
                  You ({userAge})
                </text>
              </g>
            )}

            {/* Hover crosshair */}
            {hoverAge !== null && (
              <g>
                <line
                  x1={x(hoverAge + (hoverAge < 45 ? 0.5 : 0))}
                  y1={padTop}
                  x2={x(hoverAge + (hoverAge < 45 ? 0.5 : 0))}
                  y2={height - padBottom}
                  stroke="var(--ink)"
                  strokeWidth="1.5"
                />
                {inspectedEval.eligible && (
                  <>
                    <circle
                      cx={x(hoverAge + 0.5)}
                      cy={y(inspectedEval.oldPoints)}
                      r={4.5}
                      fill="var(--ground)"
                      stroke="var(--ink)"
                      strokeWidth="2"
                    />
                    <circle
                      cx={x(hoverAge + 0.5)}
                      cy={y(inspectedEval.newPoints)}
                      r={5}
                      fill="var(--series-new-fill)"
                      stroke="var(--ground)"
                      strokeWidth="1.5"
                    />
                  </>
                )}
              </g>
            )}

            {/* Step curves: Current (dashed Charcoal Ink), 1 Jul 2027 (solid Ocean Blue) */}
            <path d={oldLinePath} fill="none" stroke="var(--ink)" strokeWidth="2.1" strokeDasharray="5 3" />
            <path d={newLinePath} fill="none" stroke="var(--series-new-fill)" strokeWidth="3" />

            {/* Opaque-backed milestone callouts (drawn LAST so no vertical line ever cuts text!) */}
            {renderCallout(x(25.2), y(40) - 9, isNarrow ? 'Peak 40' : 'Peak 40 (21–29)', 'series', 'middle')}
            {renderCallout(x(31.8), y(32) - 9, isNarrow ? '30: -8' : 'Turns 30: -8 pts', 'ink', 'middle')}
            {!isNarrow && renderCallout(x(37.6), y(25) - 9, 'Below old from 34', 'loss', 'middle')}
            {!isNarrow && renderCallout(x(44.4), y(15) - 9, 'Age 44: 15→0', 'loss', 'end')}

            {/* X axis */}
            <line
              x1={padLeft}
              y1={height - padBottom}
              x2={width - padRight}
              y2={height - padBottom}
              stroke="var(--border-strong)"
              strokeWidth="1.25"
            />
            {xTicks.map((t) => (
              <g key={t} transform={`translate(${x(t)}, ${height - padBottom})`}>
                <line y1={0} y2={5} stroke="var(--border-strong)" strokeWidth="1" />
                <text y={19} textAnchor="middle" className={styles.axisText}>
                  {t === 45 ? '45+' : t}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </section>
  );
}
