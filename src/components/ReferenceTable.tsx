import { Fragment, useState } from 'react';
import { scaleLinear } from 'd3-scale';
import {
  AGE_BANDS,
  BONUS_ITEMS,
  EDUCATION_BANDS,
  ENGLISH_BANDS,
  NEW_WORK_BANDS,
  NOMINATION_NEW_BANDS,
  OLD_AUSTRALIAN_WORK_BANDS,
  OLD_OVERSEAS_WORK_BANDS,
  PARTNER_BANDS,
  getFactorRanges,
  type LegislationRef,
  type VisaSubclass,
} from '../data/pointsTables';
import styles from './ReferenceTable.module.css';

interface ReferenceTableProps {
  subclass: VisaSubclass;
}

type CategoryId =
  | 'all'
  | 'age'
  | 'english'
  | 'work'
  | 'education'
  | 'bonuses'
  | 'partner'
  | 'nomination';

interface RefRow {
  id: string;
  band: string;
  oldLabel: string;
  newLabel: string;
  oldNum: number | null;
  newNum: number | null;
  delta: number | null;
  deltaText?: string;
  deltaTone?: 'gain' | 'loss' | 'neutral';
  oldRef: LegislationRef;
  newRef: LegislationRef;
  pending?: boolean;
  note?: string;
}

interface RefGroup {
  id: Exclude<CategoryId, 'all'>;
  title: string;
  rows: RefRow[];
}

const CATEGORIES: Array<{ id: CategoryId; label: string }> = [
  { id: 'all', label: 'All factors' },
  { id: 'age', label: 'Age' },
  { id: 'english', label: 'English' },
  { id: 'work', label: 'Employment' },
  { id: 'education', label: 'Education' },
  { id: 'bonuses', label: 'Study & bonuses' },
  { id: 'partner', label: 'Partner' },
  { id: 'nomination', label: 'State 190/491' },
];

const dumbbellScale = scaleLinear().domain([0, 50]).range([6, 114]);

function InlineDumbbell({ oldNum, newNum, pending }: { oldNum: number; newNum: number; pending?: boolean }) {
  const xOld = dumbbellScale(Math.min(50, oldNum));
  const xNew = dumbbellScale(Math.min(50, newNum));
  const isGain = newNum > oldNum;
  const isLoss = newNum < oldNum;
  const isSame = newNum === oldNum && !pending;

  const stemStroke = pending
    ? 'var(--pending-stroke)'
    : isGain
      ? 'var(--gain-fill)'
      : isLoss
        ? 'var(--loss-fill)'
        : 'var(--border-strong)';

  return (
    <svg width="120" height="20" aria-hidden="true" className={styles.dumbbellSvg}>
      <line x1="6" y1="10" x2="114" y2="10" stroke="var(--border)" strokeWidth="1" />
      {!isSame && (
        <line
          x1={xOld}
          y1="10"
          x2={xNew}
          y2="10"
          stroke={stemStroke}
          strokeWidth="2.4"
          strokeDasharray={pending ? '3 2' : undefined}
        />
      )}
      {isSame ? (
        <>
          <circle cx={xOld} cy="10" r="5" fill="var(--ground)" stroke="var(--ink)" strokeWidth="1.75" />
          <circle cx={xNew} cy="10" r="2.6" fill="var(--series-new-fill)" />
        </>
      ) : (
        <>
          <circle cx={xOld} cy="10" r="3.8" fill="var(--ground)" stroke="var(--ink)" strokeWidth="1.8" />
          <circle
            cx={xNew}
            cy="10"
            r="4.2"
            fill={pending ? 'var(--ground)' : 'var(--series-new-fill)'}
            stroke={pending ? 'var(--pending-stroke)' : 'var(--ground)'}
            strokeWidth={pending ? '1.6' : '1.2'}
            strokeDasharray={pending ? '2 1' : undefined}
          />
        </>
      )}
    </svg>
  );
}

export function ReferenceTable({ subclass }: ReferenceTableProps) {
  const [category, setCategory] = useState<CategoryId>('all');
  const ranges = getFactorRanges(subclass);

  const groups: RefGroup[] = [
    {
      id: 'age',
      title: 'Age at time of invitation (Part 6D.1)',
      rows: AGE_BANDS.map((b) => ({
        id: b.id,
        band: `${b.label} years`,
        oldLabel: String(b.oldPoints),
        newLabel: String(b.newPoints),
        oldNum: b.oldPoints,
        newNum: b.newPoints,
        delta: b.newPoints - b.oldPoints,
        oldRef: b.oldRef,
        newRef: b.newRef,
      })),
    },
    {
      id: 'english',
      title: 'English language skills (Part 6D.2)',
      rows: ENGLISH_BANDS.map((b) => ({
        id: `en-${b.id}`,
        band: b.label,
        oldLabel: String(b.oldPoints),
        newLabel: String(b.newPoints),
        oldNum: b.oldPoints,
        newNum: b.newPoints,
        delta: b.newPoints - b.oldPoints,
        oldRef: b.oldRef,
        newRef: b.newRef,
      })),
    },
    {
      id: 'work',
      title: 'Skilled employment in last 10 years (Part 6D.3)',
      rows: [
        {
          id: 'work-sl1',
          band: '24+ months combined (Aus or overseas), ANZSCO Skill Level 1',
          oldLabel: `${OLD_AUSTRALIAN_WORK_BANDS[1].points}–${OLD_AUSTRALIAN_WORK_BANDS[4].points}`,
          newLabel: String(NEW_WORK_BANDS[0].points),
          oldNum: null,
          newNum: NEW_WORK_BANDS[0].points,
          delta: null,
          oldRef: OLD_AUSTRALIAN_WORK_BANDS[4].ref,
          newRef: NEW_WORK_BANDS[0].ref,
          note: `Current law splits overseas (0–${OLD_OVERSEAS_WORK_BANDS[3].points}) and Australian (0–${OLD_AUSTRALIAN_WORK_BANDS[4].points}), capped at 20.`,
        },
        {
          id: 'work-sl2',
          band: '24+ months combined, ANZSCO Skill Level 2',
          oldLabel: '0–20',
          newLabel: String(NEW_WORK_BANDS[1].points),
          oldNum: null,
          newNum: NEW_WORK_BANDS[1].points,
          delta: null,
          oldRef: OLD_AUSTRALIAN_WORK_BANDS[4].ref,
          newRef: NEW_WORK_BANDS[1].ref,
        },
        {
          id: 'work-sl3',
          band: 'ANZSCO Skill Level 3–5 (or under 24 months)',
          oldLabel: '0–20',
          newLabel: '0',
          oldNum: null,
          newNum: 0,
          delta: null,
          oldRef: OLD_AUSTRALIAN_WORK_BANDS[2].ref,
          newRef: NEW_WORK_BANDS[2].ref,
        },
      ],
    },
    {
      id: 'education',
      title: 'Education and priority skills (Part 6D.4, highest single item only)',
      rows: [
        {
          id: 'bonus-priority',
          band: BONUS_ITEMS.priority_skills.label,
          oldLabel: '0',
          newLabel: `${BONUS_ITEMS.priority_skills.newPoints} (pending)`,
          oldNum: 0,
          newNum: BONUS_ITEMS.priority_skills.newPoints,
          delta: BONUS_ITEMS.priority_skills.newPoints,
          oldRef: BONUS_ITEMS.priority_skills.oldRef,
          newRef: BONUS_ITEMS.priority_skills.newRef,
          pending: true,
          note: BONUS_ITEMS.priority_skills.note,
        },
        ...EDUCATION_BANDS.filter((b) => b.id !== 'none').map((b) => ({
          id: `edu-${b.id}`,
          band: b.label,
          oldLabel: String(b.oldPoints),
          newLabel: String(b.newPoints),
          oldNum: b.oldPoints,
          newNum: b.newPoints,
          delta: b.newPoints - b.oldPoints,
          oldRef: b.oldRef,
          newRef: b.newRef,
        })),
      ],
    },
    {
      id: 'bonuses',
      title: 'Study, STEM, Professional Year, and community language (Parts 6D.5 to 6D.7)',
      rows: (
        ['specialist_education', 'professional_year', 'australian_study', 'community_language', 'regional_study'] as const
      ).map((key) => {
        const item = BONUS_ITEMS[key];
        const newPtsForSub =
          key === 'regional_study'
            ? item.subclassesNew.includes(subclass)
              ? item.newPoints
              : 0
            : item.newPoints;
        return {
          id: `bonus-${key}`,
          band: item.label,
          oldLabel: String(item.oldPoints),
          newLabel:
            key === 'regional_study'
              ? '5 (190/491 only)'
              : item.newPoints === 0
                ? 'Removed (0)'
                : String(item.newPoints),
          oldNum: item.oldPoints,
          newNum: newPtsForSub,
          delta: newPtsForSub - item.oldPoints,
          oldRef: item.oldRef,
          newRef: item.newRef,
          note: item.note,
        };
      }),
    },
    {
      id: 'partner',
      title: 'Partner qualifications (Part 6D.8)',
      rows: PARTNER_BANDS.filter((b) => b.id !== 'ineligible_or_none').map((b) => {
        const dWithSa = b.newPoints - b.oldPointsWithSkillsAssessment;
        const dNoSa = b.newPoints - b.oldPointsWithoutSkillsAssessment;
        const fmt = (n: number) => (n > 0 ? `+${n}` : String(n));
        let deltaTone: 'gain' | 'loss' | 'neutral' = 'neutral';
        if (dWithSa >= 0 && dNoSa >= 0 && (dWithSa > 0 || dNoSa > 0)) {
          deltaTone = 'gain';
        } else if (dWithSa <= 0 && dNoSa <= 0 && (dWithSa < 0 || dNoSa < 0)) {
          deltaTone = 'loss';
        }
        return {
          id: `pt-${b.id}`,
          band: b.label,
          oldLabel: b.usesSkillsAssessmentRule
            ? `${b.oldPointsWithoutSkillsAssessment} or ${b.oldPointsWithSkillsAssessment}*`
            : String(b.oldPointsWithoutSkillsAssessment),
          newLabel: String(b.newPoints),
          oldNum: b.oldPointsWithSkillsAssessment,
          newNum: b.newPoints,
          delta: b.usesSkillsAssessmentRule ? (dWithSa === dNoSa ? dWithSa : null) : dWithSa,
          deltaText:
            b.usesSkillsAssessmentRule && dWithSa !== dNoSa
              ? `${fmt(dNoSa)} or ${fmt(dWithSa)}`
              : undefined,
          deltaTone,
          oldRef: b.oldRef,
          newRef: b.newRef,
        };
      }),
    },
    {
      id: 'nomination',
      title: 'State or Territory nomination (Parts 6D.9 and 6D.10)',
      rows: [
        {
          id: 'nom-190',
          band: 'Subclass 190 nomination (State/Territory Groups 1–5, unpublished)',
          oldLabel: '5',
          newLabel: '5–25 (pending)',
          oldNum: 5,
          newNum: 25,
          delta: null,
          oldRef: NOMINATION_NEW_BANDS[0].oldRef,
          newRef: { item: '6D91 to 6D95', url: NOMINATION_NEW_BANDS[0].newRef.url },
          pending: true,
        },
        {
          id: 'nom-491',
          band: 'Subclass 491 nomination or family sponsor (Groups 1–5, unpublished)',
          oldLabel: '15',
          newLabel: '5–25 (pending)',
          oldNum: 15,
          newNum: 25,
          delta: null,
          oldRef: NOMINATION_NEW_BANDS[5].oldRef,
          newRef: { item: '6D101 to 6D105', url: NOMINATION_NEW_BANDS[5].newRef.url },
          pending: true,
        },
      ],
    },
  ];

  const visibleGroups = category === 'all' ? groups : groups.filter((g) => g.id === category);
  const maxSpread = 50;

  return (
    <section id="reference" className={styles.card} aria-labelledby="reference-heading">
      <div>
        <h1 id="reference-heading" className={styles.heading}>
          Schedule 6D: Current vs 1&nbsp;July&nbsp;2027
        </h1>
      </div>

      {/* Factor point spreads */}
      <div className={styles.rangesStrip} aria-label="Factor point range summary">
        <div className={styles.rangesHead}>
          <h3 className={styles.rangesTitle}>
            How maximum weight shifts by category (Subclass {subclass})
          </h3>
          <span className={styles.rangesLegend}>Hollow bar = current law, blue = 1 Jul 2027</span>
        </div>
        <div className={styles.rangesGrid}>
          {ranges.map((r) => (
            <div key={r.id} className={styles.rangeItem}>
              <div className={styles.rangeTop}>
                <span className={styles.rangeLabel}>{r.label}</span>
                <span className={`${styles.rangeNums} tabular`}>
                  Old {r.oldMin}–{r.oldMax} →{' '}
                  <strong className={styles.rangeNewText}>
                    2027: {r.newMin}–{r.newMax}
                  </strong>
                </span>
              </div>
              <div className={styles.rangeBars} aria-hidden="true">
                <div className={styles.rangeTrack}>
                  <div
                    className={styles.rangeBarOld}
                    style={{
                      left: `${(r.oldMin / maxSpread) * 100}%`,
                      width: `${Math.max(3, ((r.oldMax - r.oldMin) / maxSpread) * 100)}%`,
                    }}
                  />
                </div>
                <div className={styles.rangeTrack}>
                  <div
                    className={styles.rangeBarNew}
                    style={{
                      left: `${(r.newMin / maxSpread) * 100}%`,
                      width: `${Math.max(3, ((r.newMax - r.newMin) / maxSpread) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filter pills */}
      <div className={`${styles.filterBar} noPrint`} role="tablist" aria-label="Filter points table by factor">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            className={`${styles.filterBtn} ${category === cat.id ? styles.filterActive : ''}`}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Container-queried responsive table */}
      <div
        className={styles.tableContainer}
        tabIndex={0}
        role="region"
        aria-labelledby="ref-table-caption"
      >
        <table className={styles.table}>
          <caption id="ref-table-caption" className="srOnly">
            Complete Schedule 6D points table comparing current law and F2026L01742 from 1 July 2027
          </caption>
          <thead>
            <tr>
              <th scope="col">Band / requirement</th>
              <th scope="col" className={styles.numCol}>
                Current
              </th>
              <th scope="col" className={styles.numCol}>
                1 Jul 2027
              </th>
              <th scope="col" className={styles.dumbbellCol}>
                Shift (0–50)
              </th>
              <th scope="col" className={styles.numCol}>
                Change
              </th>
              <th scope="col" className={styles.refCol}>
                New item
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleGroups.map((group) => (
              <Fragment key={group.id}>
                <tr className={styles.groupRow}>
                  <th colSpan={6} scope="colgroup" className={styles.groupCell}>
                    {group.title}
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.id} className={styles.dataRow}>
                    <th scope="row" className={styles.rowHeader}>
                      <span className={styles.bandText}>
                        {row.band} {row.pending && <span className="pendingBadge">pending</span>}
                      </span>
                      {row.note && <span className={styles.bandNote}>{row.note}</span>}
                    </th>
                    <td className={`${styles.numCol} tabular`} data-col="Current">
                      <a href={row.oldRef.url} target="_blank" rel="noreferrer" className={styles.cellLink}>
                        {row.oldLabel}
                      </a>
                    </td>
                    <td className={`${styles.numCol} seriesNewText`} data-col="1 Jul 2027">
                      <a href={row.newRef.url} target="_blank" rel="noreferrer" className={styles.cellLink}>
                        {row.newLabel}
                      </a>
                    </td>
                    <td className={styles.dumbbellCol} data-col="Shift">
                      {row.oldNum !== null && row.newNum !== null ? (
                        <InlineDumbbell oldNum={row.oldNum} newNum={row.newNum} pending={row.pending} />
                      ) : (
                        <span className={styles.noneRef}>Depends on years</span>
                      )}
                    </td>
                    <td
                      className={`${styles.numCol} ${
                        row.deltaTone === 'gain'
                          ? 'deltaPositive'
                          : row.deltaTone === 'loss'
                            ? 'deltaNegative'
                            : row.delta === null
                              ? 'deltaZero'
                              : row.delta > 0
                                ? 'deltaPositive'
                                : row.delta < 0
                                  ? 'deltaNegative'
                                  : 'deltaZero'
                      }`}
                      data-col="Change"
                    >
                      {row.deltaText
                        ? row.deltaText
                        : row.delta === null
                          ? 'Varies'
                          : row.delta > 0
                            ? `+${row.delta}`
                            : row.delta}
                    </td>
                    <td className={styles.refCol} data-col="New item">
                      {row.newRef.item ? (
                        <a href={row.newRef.url} target="_blank" rel="noreferrer" className="itemLink">
                          {row.newRef.item}
                        </a>
                      ) : (
                        <span className={styles.noneRef}>None</span>
                      )}
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
