import { useId, useMemo } from 'react';
import { scaleLinear } from 'd3-scale';
import {
  AGE_BANDS,
  BONUS_ITEMS,
  EDUCATION_BANDS,
  ENGLISH_BANDS,
  OLD_WORK_COMBINED_CAP,
  PARTNER_BANDS,
  type ApplicantProfile,
} from '../data/pointsTables';
import { useContainerWidth } from '../lib/useContainerWidth';
import styles from './PolicyShiftChart.module.css';

interface PolicyShiftChartProps {
  profile: ApplicantProfile;
  userAge: number;
}

interface ShiftItem {
  id: string;
  scope: 'universal' | 'occupation';
  label: string;
  shortLabel: string;
  oldPts: number;
  newPts: number;
  delta: number;
  pending?: boolean;
  appliesToUser: boolean;
  refItem: string | null;
}

export function PolicyShiftChart({ profile, userAge }: PolicyShiftChartProps) {
  const [containerRef, width] = useContainerWidth(900);
  const patternId = useId().replace(/:/g, '');

  const items: ShiftItem[] = useMemo(() => {
    const phd = EDUCATION_BANDS.find((b) => b.id === 'doctorate')!;
    const bach = EDUCATION_BANDS.find((b) => b.id === 'bachelor_or_masters')!;
    const supEng = ENGLISH_BANDS.find((b) => b.id === 'superior')!;
    const profEng = ENGLISH_BANDS.find((b) => b.id === 'proficient')!;
    const age21 = AGE_BANDS.find((b) => b.id === 'age-21-24')!;
    const age25 = AGE_BANDS.find((b) => b.id === 'age-25-29')!;
    const age37 = AGE_BANDS.find((b) => b.id === 'age-37-39')!;
    const age42 = AGE_BANDS.find((b) => b.id === 'age-42-43')!;
    const age44 = AGE_BANDS.find((b) => b.id === 'age-44')!;
    const single = PARTNER_BANDS.find((b) => b.id === 'single_or_aus_partner')!;
    const partnerPhdSup = PARTNER_BANDS.find((b) => b.id === 'doctorate_superior')!;
    const partnerComp = PARTNER_BANDS.find((b) => b.id === 'competent_only')!;

    const hasWork = profile.australianWorkMonths + profile.overseasWorkMonths > 0;

    return [
      // Band 1: Universal shifts (apply inside every occupation)
      {
        id: 'sup-eng',
        scope: 'universal',
        label: 'Superior English (IELTS 8+)',
        shortLabel: 'Superior English',
        oldPts: supEng.oldPoints,
        newPts: supEng.newPoints,
        delta: supEng.newPoints - supEng.oldPoints,
        appliesToUser: profile.english === 'superior',
        refItem: supEng.newRef.item,
      },
      {
        id: 'age-21-24',
        scope: 'universal',
        label: 'Age 21–24',
        shortLabel: 'Age 21–24',
        oldPts: age21.oldPoints,
        newPts: age21.newPoints,
        delta: age21.newPoints - age21.oldPoints,
        appliesToUser: userAge >= 21 && userAge <= 24,
        refItem: age21.newRef.item,
      },
      {
        id: 'single',
        scope: 'universal',
        label: 'Single / Australian partner',
        shortLabel: 'Single / Aus partner',
        oldPts: single.oldPointsWithoutSkillsAssessment,
        newPts: single.newPoints,
        delta: single.newPoints - single.oldPointsWithoutSkillsAssessment,
        appliesToUser: profile.partner === 'single_or_aus_partner',
        refItem: single.newRef.item,
      },
      {
        id: 'age-25-29',
        scope: 'universal',
        label: 'Age 25–29',
        shortLabel: 'Age 25–29',
        oldPts: age25.oldPoints,
        newPts: age25.newPoints,
        delta: age25.newPoints - age25.oldPoints,
        appliesToUser: userAge >= 25 && userAge <= 29,
        refItem: age25.newRef.item,
      },
      {
        id: 'prof-eng',
        scope: 'universal',
        label: 'Proficient English (IELTS 7+)',
        shortLabel: 'Proficient English',
        oldPts: profEng.oldPoints,
        newPts: profEng.newPoints,
        delta: profEng.newPoints - profEng.oldPoints,
        appliesToUser: profile.english === 'proficient',
        refItem: profEng.newRef.item,
      },
      {
        id: 'partner-phd',
        scope: 'universal',
        label: 'Partner: PhD + Superior English',
        shortLabel: 'Partner PhD+Sup',
        oldPts: partnerPhdSup.oldPointsWithSkillsAssessment,
        newPts: partnerPhdSup.newPoints,
        delta: partnerPhdSup.newPoints - partnerPhdSup.oldPointsWithSkillsAssessment,
        appliesToUser: profile.partner === 'doctorate_superior',
        refItem: partnerPhdSup.newRef.item,
      },
      {
        id: 'bachelor',
        scope: 'universal',
        label: 'Bachelor / Master\'s degree',
        shortLabel: 'Bachelor / Master\'s',
        oldPts: bach.oldPoints,
        newPts: bach.newPoints,
        delta: bach.newPoints - bach.oldPoints,
        appliesToUser: profile.education === 'bachelor_or_masters',
        refItem: bach.newRef.item,
      },
      {
        id: 'regional-189',
        scope: 'universal',
        label: 'Regional study (Subclass 189)',
        shortLabel: 'Regional (189)',
        oldPts: BONUS_ITEMS.regional_study.oldPoints,
        newPts: 0,
        delta: -BONUS_ITEMS.regional_study.oldPoints,
        appliesToUser: profile.regionalStudy && profile.subclass === '189',
        refItem: null,
      },
      {
        id: 'py',
        scope: 'universal',
        label: 'Professional Year',
        shortLabel: 'Professional Year',
        oldPts: BONUS_ITEMS.professional_year.oldPoints,
        newPts: 0,
        delta: -BONUS_ITEMS.professional_year.oldPoints,
        appliesToUser: profile.professionalYear,
        refItem: null,
      },
      {
        id: 'partner-comp',
        scope: 'universal',
        label: 'Partner: competent English only',
        shortLabel: 'Partner competent',
        oldPts: partnerComp.oldPointsWithoutSkillsAssessment,
        newPts: partnerComp.newPoints,
        delta: partnerComp.newPoints - partnerComp.oldPointsWithoutSkillsAssessment,
        appliesToUser: profile.partner === 'competent_only',
        refItem: null,
      },
      {
        id: 'age-37-39',
        scope: 'universal',
        label: 'Age 37–39',
        shortLabel: 'Age 37–39',
        oldPts: age37.oldPoints,
        newPts: age37.newPoints,
        delta: age37.newPoints - age37.oldPoints,
        appliesToUser: userAge >= 37 && userAge <= 39,
        refItem: age37.newRef.item,
      },
      {
        id: 'age-42-43',
        scope: 'universal',
        label: 'Age 42–43',
        shortLabel: 'Age 42–43',
        oldPts: age42.oldPoints,
        newPts: age42.newPoints,
        delta: age42.newPoints - age42.oldPoints,
        appliesToUser: userAge >= 42 && userAge <= 43,
        refItem: age42.newRef.item,
      },
      {
        id: 'age-44',
        scope: 'universal',
        label: 'Age 44',
        shortLabel: 'Age 44',
        oldPts: age44.oldPoints,
        newPts: age44.newPoints,
        delta: age44.newPoints - age44.oldPoints,
        appliesToUser: userAge === 44,
        refItem: null,
      },
      // Band 2: Occupation-dependent shifts (only matter in specific occupation pools)
      {
        id: 'priority',
        scope: 'occupation',
        label: 'Priority skills (replaces degree)',
        shortLabel: 'Priority skills',
        oldPts: BONUS_ITEMS.priority_skills.oldPoints,
        newPts: BONUS_ITEMS.priority_skills.newPoints,
        delta: BONUS_ITEMS.priority_skills.newPoints - BONUS_ITEMS.priority_skills.oldPoints,
        pending: true,
        appliesToUser: profile.prioritySkills,
        refItem: BONUS_ITEMS.priority_skills.newRef.item,
      },
      {
        id: 'phd',
        scope: 'occupation',
        label: 'Doctorate (PhD, mixed pools)',
        shortLabel: 'Doctorate (PhD)',
        oldPts: phd.oldPoints,
        newPts: phd.newPoints,
        delta: phd.newPoints - phd.oldPoints,
        appliesToUser: profile.education === 'doctorate',
        refItem: phd.newRef.item,
      },
      {
        id: 'stem',
        scope: 'occupation',
        label: 'Specialist STEM research bonus',
        shortLabel: 'Specialist STEM',
        oldPts: BONUS_ITEMS.specialist_education.oldPoints,
        newPts: 0,
        delta: -BONUS_ITEMS.specialist_education.oldPoints,
        appliesToUser: profile.specialistStem,
        refItem: null,
      },
      {
        id: 'sl3-work',
        scope: 'occupation',
        label: 'Skill Level 3–5 work (trades)',
        shortLabel: 'SL 3–5 work',
        oldPts: OLD_WORK_COMBINED_CAP,
        newPts: 0,
        delta: -OLD_WORK_COMBINED_CAP,
        appliesToUser: profile.skillLevel >= 3 && hasWork,
        refItem: null,
      },
    ];
  }, [profile, userAge]);

  const universalItems = items.filter((i) => i.scope === 'universal');
  const occupationItems = items.filter((i) => i.scope === 'occupation');
  const universalGainsCount = universalItems.filter((i) => i.delta > 0).length;

  const isCompact = width < 560;
  const labelW = isCompact ? 124 : 244;
  const negLabelPad = isCompact ? 34 : 84;
  const posLabelPad = isCompact ? 38 : 98;
  const plotLeft = labelW + negLabelPad;
  const plotRight = Math.max(plotLeft + 100, width - posLabelPad);

  const x = scaleLinear().domain([-20, 50]).range([plotLeft, plotRight]);
  const zeroX = x(0);
  const ticks = isCompact ? [-20, 0, 20, 40] : [-20, -10, 0, 10, 20, 30, 40, 50];

  const topPad = 24;
  const bandHeadH = 24;
  const rowH = 29;
  const gainCutGap = 10;
  const sectionGap = 16;

  const band1HeadY = topPad;
  const band1StartY = band1HeadY + bandHeadH + 4;
  const universalRowY = (idx: number) =>
    band1StartY + idx * rowH + (idx >= universalGainsCount ? gainCutGap : 0);
  const universalDividerY = band1StartY + universalGainsCount * rowH + gainCutGap / 2;

  const band2HeadY = band1StartY + universalItems.length * rowH + gainCutGap + sectionGap;
  const band2StartY = band2HeadY + bandHeadH + 4;
  const occupationRowY = (idx: number) => band2StartY + idx * rowH;

  const svgHeight = band2StartY + occupationItems.length * rowH + 10;

  return (
    <section className={styles.card} aria-labelledby="policy-shift-heading">
      <div className={styles.head}>
        <div>
          <h2 id="policy-shift-heading" className={styles.heading}>
            Where the points moved
          </h2>
        </div>

        <div className={styles.legend} aria-hidden="true">
          <span className={styles.legItem}>
            <span className={styles.swGain} /> Boosted
          </span>
          <span className={styles.legItem}>
            <span className={styles.swLoss} /> Cut / removed
          </span>
          <span className={styles.legItem}>
            <span className={styles.swPending} /> Pending list
          </span>
          <span className={styles.legItem}>
            <span className={styles.swYou} /> Applies to you
          </span>
        </div>
      </div>

      <div className={styles.chartWrap} ref={containerRef}>
        <svg
          width={width}
          height={svgHeight}
          role="img"
          aria-label="Diverging bar chart showing which skilled migration factors gained points and which were cut or removed from 1 July 2027."
          className={styles.svg}
        >
          <defs>
            <pattern
              id={`shift-hatch-${patternId}`}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--pending-stroke)" strokeWidth="2.2" />
            </pattern>
          </defs>

          {/* Grid lines */}
          {ticks.map((t) => (
            <g key={t} transform={`translate(${x(t)}, 0)`}>
              <line
                y1={band1StartY - 4}
                y2={svgHeight - 6}
                stroke={t === 0 ? 'var(--ink)' : 'var(--border)'}
                strokeWidth={t === 0 ? 1.5 : 1}
                opacity={t === 0 ? 0.75 : 1}
              />
              <text y={14} textAnchor="middle" className={t === 0 ? styles.zeroTick : styles.tickText}>
                {t > 0 ? `+${t}` : t}
              </text>
            </g>
          ))}

          {/* Section 1 banner: Every occupation */}
          <g>
            <rect x={0} y={band1HeadY} width={width} height={bandHeadH} rx="3" fill="var(--canvas)" />
            <text x={8} y={band1HeadY + 15.5} className={styles.bandTitle}>
              EVERY OCCUPATION
            </text>
            {!isCompact && (
              <text x={width - 8} y={band1HeadY + 15.5} textAnchor="end" className={styles.bandHint}>
                Reshuffles peers inside every ANZSCO code
              </text>
            )}
          </g>

          {/* Subtle divider between gains and cuts in universal band */}
          <line
            x1={0}
            y1={universalDividerY}
            x2={width}
            y2={universalDividerY}
            stroke="var(--border-strong)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Section 2 banner: Occupation-dependent */}
          <g>
            <rect x={0} y={band2HeadY} width={width} height={bandHeadH} rx="3" fill="var(--canvas)" />
            <text x={8} y={band2HeadY + 15.5} className={styles.bandTitle}>
              DEPENDS ON YOUR OCCUPATION
            </text>
            {!isCompact && (
              <text x={width - 8} y={band2HeadY + 15.5} textAnchor="end" className={styles.bandHint}>
                Only shifts rank where PhDs, trades or Priority Skills apply
              </text>
            )}
          </g>

          {[
            ...universalItems.map((item, idx) => ({ item, y: universalRowY(idx) })),
            ...occupationItems.map((item, idx) => ({ item, y: occupationRowY(idx) })),
          ].map(({ item, y }) => {
            const barH = 18;
            const barTop = y + (rowH - barH) / 2;
            const isPos = item.delta > 0;
            const xBar = isPos ? zeroX : x(item.delta);
            const barW = Math.max(2, Math.abs(x(item.delta) - zeroX));

            const fill = item.pending
              ? `url(#shift-hatch-${patternId})`
              : isPos
                ? 'var(--gain-fill)'
                : 'var(--loss-fill)';

            const compactVal = item.delta > 0 ? `+${item.delta}` : String(item.delta);
            const fullVal = item.pending
              ? `+${item.delta} (pending)`
              : `${compactVal} (${item.oldPts}→${item.newPts})`;

            return (
              <g key={item.id}>
                {item.appliesToUser && (
                  <rect
                    x={0}
                    y={y + 1}
                    width={width}
                    height={rowH - 2}
                    rx="4"
                    fill="var(--series-new-tint)"
                  />
                )}

                {item.appliesToUser && (
                  <circle cx={6} cy={y + rowH / 2} r={3.5} fill="var(--series-new-fill)" />
                )}

                <text
                  x={item.appliesToUser ? 16 : 4}
                  y={y + rowH / 2 + 4}
                  className={item.appliesToUser ? styles.labelYou : styles.label}
                >
                  {isCompact ? item.shortLabel : item.label}
                </text>

                <rect
                  x={xBar}
                  y={barTop}
                  width={barW}
                  height={barH}
                  rx="2.5"
                  fill={fill}
                  stroke={item.pending ? 'var(--pending-stroke)' : 'none'}
                  strokeWidth={item.pending ? 1.4 : 0}
                  strokeDasharray={item.pending ? '3 2' : undefined}
                />

                <text
                  x={isPos ? xBar + barW + 6 : xBar - 6}
                  y={y + rowH / 2 + 4}
                  textAnchor={isPos ? 'start' : 'end'}
                  className={
                    item.pending
                      ? styles.valPending
                      : isPos
                        ? styles.valGain
                        : styles.valLoss
                  }
                >
                  {isCompact ? compactVal : fullVal}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
