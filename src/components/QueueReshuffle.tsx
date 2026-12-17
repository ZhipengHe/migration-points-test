import { useId, useMemo, useState } from 'react';
import { scaleLinear } from 'd3-scale';
import {
  PEER_POOLS,
  getPeerCeiling,
  type ApplicantProfile,
  type PeerPoolId,
} from '../data/pointsTables';
import {
  dobForAgeOnDate,
  evaluatePeerPool,
  evaluateProfile,
  type FactorScoreLine,
  type ScoreResult,
} from '../lib/scoring';
import { useContainerWidth } from '../lib/useContainerWidth';
import styles from './QueueReshuffle.module.css';

interface QueueReshuffleProps {
  userProfile: ApplicantProfile;
  userResult: ScoreResult;
  userSubclass: ApplicantProfile['subclass'];
  invitationDate: string;
  poolId?: PeerPoolId;
  onChangePool?: (next: PeerPoolId) => void;
  onLoadSample: (next: ApplicantProfile) => void;
  embedded?: boolean;
}

type ViewMode = 'rank' | 'share' | 'table';

interface QueueRow {
  key: string;
  label: string;
  shortLabel: string;
  compactLabel: string;
  summary: string;
  oldTotal: number;
  newTotal: number;
  delta: number;
  oldPct: number;
  newPct: number;
  pctDiff: number;
  oldRank: number;
  newRank: number;
  oldTied: boolean;
  newTied: boolean;
  oldSlot: number;
  newSlot: number;
  rankDiff: number;
  tone: 'gain' | 'loss' | 'neutral';
  isUser: boolean;
  applicantId?: string;
  drivers: Array<{ id: string; label: string; delta: number }>;
}

function compactDriverLabel(line: FactorScoreLine): string {
  switch (line.id) {
    case 'priority_skills':
      return 'Priority 6D41';
    case 'specialist_education':
      return 'STEM';
    case 'professional_year':
      return 'Prof Year';
    case 'regional_study':
      return 'Regional';
    case 'work':
      return 'Work';
    case 'partner':
      return line.detail.startsWith('Single') ? 'Single' : 'Partner';
    case 'education':
      return 'Degree';
    case 'nomination':
      return 'Nomination';
    default:
      return line.label;
  }
}

function userMatchesPool(profile: ApplicantProfile, poolId: PeerPoolId): boolean {
  if (poolId === 'overall') return true;
  if (poolId === 'trades-sl3') return profile.skillLevel >= 3;
  if (poolId === 'tech-sl2') return profile.skillLevel === 2;
  return profile.skillLevel === 1;
}

export function QueueReshuffle({
  userProfile,
  userResult,
  userSubclass,
  invitationDate,
  poolId,
  onChangePool,
  onLoadSample,
  embedded = false,
}: QueueReshuffleProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('rank');
  const [internalPoolId, setInternalPoolId] = useState<PeerPoolId>('overall');
  const [simulatePriority, setSimulatePriority] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [containerRef, width] = useContainerWidth(900);
  const uid = useId().replace(/:/g, '');

  const activePoolId: PeerPoolId = poolId ?? internalPoolId;
  const poolDef = PEER_POOLS.find((p) => p.id === activePoolId) ?? PEER_POOLS[0];
  const effectivePriority = Boolean(poolDef.supportsPriorityToggle) && simulatePriority;
  const poolCeiling = getPeerCeiling('189', activePoolId);

  const handleSelectPool = (next: PeerPoolId) => {
    setSelectedKey(null);
    setHoveredKey(null);
    if (next !== 'stem-phd') {
      setSimulatePriority(false);
    }
    if (onChangePool) {
      onChangePool(next);
    } else {
      setInternalPoolId(next);
    }
  };

  const peers = useMemo(
    () => evaluatePeerPool(activePoolId, { simulatePrioritySkills: effectivePriority }),
    [activePoolId, effectivePriority],
  );

  const rows: QueueRow[] = useMemo(() => {
    const raw = peers.map((s, idx) => ({
      key: s.id,
      order: idx,
      label: s.name,
      shortLabel: s.shortLabel,
      compactLabel: s.compactLabel,
      summary: s.summary,
      oldTotal: s.oldTotal,
      newTotal: s.newTotal,
      delta: s.delta,
      oldPct: s.oldCeilingPct,
      newPct: s.newCeilingPct,
      isUser: false,
      applicantId: s.id as string | undefined,
      lines: s.lines,
    }));

    const includeUser = userResult.eligible && (embedded || userMatchesPool(userProfile, activePoolId));
    if (includeUser) {
      const userEval = effectivePriority
        ? evaluateProfile({ ...userProfile, prioritySkills: true, allowPriorityStacking: false })
        : userResult;
      const priorityPending = effectivePriority
        ? (userEval.lines.find((line) => line.id === 'priority_skills')?.pendingNewPoints ?? 0)
        : 0;
      const userNewTotal = userResult.newTotal + priorityPending;
      const userLines = effectivePriority
        ? userEval.lines.map((line) =>
            line.id === 'priority_skills' && line.pendingNewPoints > 0
              ? { ...line, label: 'Priority 6D41', newPoints: line.pendingNewPoints, delta: line.pendingNewPoints }
              : line,
          )
        : userResult.lines;

      const userCeiling = getPeerCeiling(userSubclass, activePoolId);
      const userOldMax = Math.max(userCeiling.oldMax, userResult.oldTotal);
      const userNewMax = Math.max(userCeiling.newMax, userNewTotal);

      raw.push({
        key: 'user-profile',
        order: 99,
        label: `Your profile (Subclass ${userSubclass})`,
        shortLabel: `You (${userSubclass})`,
        compactLabel: `You (${userSubclass})`,
        summary: `Age ${userResult.age}, ${effectivePriority ? 'with Priority 6D41' : 'confirmed points'}`,
        oldTotal: userResult.oldTotal,
        newTotal: userNewTotal,
        delta: userNewTotal - userResult.oldTotal,
        oldPct: Math.round((userResult.oldTotal / userOldMax) * 100),
        newPct: Math.round((userNewTotal / userNewMax) * 100),
        isUser: true,
        applicantId: undefined,
        lines: userLines,
      });
    }

    const oldSorted = [...raw].sort(
      (a, b) => b.oldTotal - a.oldTotal || b.newTotal - a.newTotal || a.order - b.order,
    );
    const newSorted = [...raw].sort(
      (a, b) => b.newTotal - a.newTotal || b.oldTotal - a.oldTotal || a.order - b.order,
    );

    const oldSlotMap = new Map(oldSorted.map((r, i) => [r.key, i]));
    const newSlotMap = new Map(newSorted.map((r, i) => [r.key, i]));

    return raw.map((r) => {
      const oldRank = 1 + raw.filter((o) => o.oldTotal > r.oldTotal).length;
      const newRank = 1 + raw.filter((o) => o.newTotal > r.newTotal).length;
      const oldTied = raw.filter((o) => o.oldTotal === r.oldTotal).length > 1;
      const newTied = raw.filter((o) => o.newTotal === r.newTotal).length > 1;
      const rankDiff = oldRank - newRank;
      const pctDiff = r.newPct - r.oldPct;

      let tone: 'gain' | 'loss' | 'neutral' = 'neutral';
      if (r.newTotal < r.oldTotal || pctDiff <= -4 || rankDiff <= -2) {
        tone = 'loss';
      } else if (pctDiff >= 4 || rankDiff >= 2) {
        tone = 'gain';
      }

      const drivers = r.lines
        .filter((l) => l.delta !== 0)
        .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
        .map((l) => ({
          id: l.id,
          label: compactDriverLabel(l),
          delta: l.delta,
        }));

      return {
        key: r.key,
        label: r.label,
        shortLabel: r.shortLabel,
        compactLabel: r.compactLabel,
        summary: r.summary,
        oldTotal: r.oldTotal,
        newTotal: r.newTotal,
        delta: r.delta,
        oldPct: r.oldPct,
        newPct: r.newPct,
        pctDiff,
        oldRank,
        newRank,
        oldTied,
        newTied,
        oldSlot: oldSlotMap.get(r.key) ?? 0,
        newSlot: newSlotMap.get(r.key) ?? 0,
        rankDiff,
        tone,
        isUser: r.isUser,
        applicantId: r.applicantId,
        drivers,
      };
    });
  }, [peers, userProfile, userResult, userSubclass, effectivePriority, embedded, activePoolId]);

  const rowsByNew = useMemo(
    () => [...rows].sort((a, b) => a.newSlot - b.newSlot),
    [rows],
  );

  const activeKey = hoveredKey ?? selectedKey;
  const inspectedRow =
    rows.find((r) => r.key === activeKey) ??
    (embedded
      ? rows.find((r) => r.isUser)
      : rows.find((r) => r.key === (effectivePriority ? 'stem-phd-fresh' : poolDef.defaultInspectId))) ??
    rowsByNew[0];

  const loadApplicantById = (id: string) => {
    const applicant = poolDef.applicants.find((a) => a.id === id);
    if (!applicant) return;
    onLoadSample({
      ...applicant.profile,
      prioritySkills: effectivePriority ? true : applicant.profile.prioritySkills,
      allowPriorityStacking: false,
      dob: dobForAgeOnDate(applicant.age, invitationDate),
      invitationDate,
    });
  };

  // Slopegraph geometry (desktop & split-screen >= 500px)
  const isMobile = width < 500;
  const isCompactSlope = width < 680;
  const rowH = 34;
  const topPad = 34;
  const svgHeight = topPad + rows.length * rowH + 12;

  const sideColW = isCompactSlope
    ? Math.max(190, Math.floor(width * 0.39))
    : Math.min(280, Math.max(200, Math.floor(width * 0.36)));
  const channelLeft = sideColW + 8;
  const channelRight = Math.max(channelLeft + 60, width - sideColW - 8);
  const midX = (channelLeft + channelRight) / 2;

  // Share-of-max dumbbell geometry
  const isCompactShare = width < 520;
  const shareLabelW = isCompactShare ? 124 : 186;
  const shareRightW = isCompactShare ? 66 : 108;
  const sharePlotW = Math.max(100, width - shareLabelW - shareRightW);
  const shareX = scaleLinear().domain([0, 100]).range([shareLabelW, shareLabelW + sharePlotW]);
  const shareTicks = isCompactShare ? [0, 25, 50, 75, 100] : [0, 20, 40, 60, 80, 100];

  const strokeForRow = (r: QueueRow) => {
    if (r.isUser) return 'var(--series-new-fill)';
    if (r.rankDiff > 0) return 'var(--gain-fill)';
    if (r.rankDiff < 0) return 'var(--loss-fill)';
    return 'var(--border-strong)';
  };

  const rankBadge = (r: QueueRow) => {
    if (r.rankDiff > 0) return { text: `▲${r.rankDiff}`, cls: styles.badgeGain };
    if (r.rankDiff < 0) return { text: `▼${Math.abs(r.rankDiff)}`, cls: styles.badgeLoss };
    return { text: '—', cls: styles.badgeFlat };
  };

  const orderedCurves = useMemo(() => {
    // Draw neutral first, then gain/loss, then user, then hovered/selected on top
    return [...rows].sort((a, b) => {
      const weight = (r: QueueRow) => {
        if (r.key === activeKey) return 4;
        if (r.isUser) return 3;
        if (r.tone !== 'neutral') return 2;
        return 1;
      };
      return weight(a) - weight(b);
    });
  }, [rows, activeKey]);

  const formatRank = (rank: number, tied: boolean) => (tied ? `=${rank}` : `#${rank}`);

  return (
    <section
      id={embedded ? undefined : 'queue-reshuffle'}
      className={embedded ? styles.embedded : styles.card}
      aria-labelledby="reshuffle-heading"
    >
      <div className={styles.head}>
        <div>
          <h2 id="reshuffle-heading" className={embedded ? styles.headingSm : styles.heading}>
            {embedded ? `Queue rank: ${poolDef.label}` : 'Who overtakes whom'}
          </h2>
        </div>

        <div className={`${styles.controls} noPrint`}>
          <div className={styles.modePills} role="tablist" aria-label="Comparison view">
            {(
              [
                { id: 'rank', label: 'Queue rank' },
                { id: 'share', label: '% of max' },
                { id: 'table', label: 'Table' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={viewMode === opt.id}
                className={`${styles.modeBtn} ${viewMode === opt.id ? styles.modeActive : ''}`}
                onClick={() => setViewMode(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Occupation peer pool selector (standalone in Who Wins & Loses) */}
      {!embedded && (
        <div className={`${styles.poolRow} noPrint`} role="tablist" aria-label="Occupation peer pool">
          {PEER_POOLS.map((pool) => {
            const isSelected = activePoolId === pool.id;
            return (
              <button
                key={pool.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`${styles.poolBtn} ${isSelected ? styles.poolBtnActive : ''}`}
                onClick={() => handleSelectPool(pool.id)}
              >
                {pool.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Editorial story strip: explains what is behind the active pool */}
      <div
        className={`${styles.storyStrip} ${activePoolId === 'overall' ? styles.storyStripOverall : ''}`}
      >
        <p className={styles.storyText}>
          <strong>
            {activePoolId === 'overall' ? 'Cross-occupation snapshot:' : `${poolDef.examples}:`}
          </strong>{' '}
          {effectivePriority && poolDef.priorityTakeaway ? poolDef.priorityTakeaway : poolDef.takeaway}
        </p>

        <div className={styles.storyMeta}>
          {poolDef.supportsPriorityToggle && (
            <button
              type="button"
              aria-pressed={effectivePriority}
              className={`${styles.priorityToggle} ${effectivePriority ? styles.priorityToggleActive : ''} noPrint`}
              onClick={() => setSimulatePriority((v) => !v)}
            >
              <span className={styles.priorityDot} aria-hidden="true" />
              <span>If Priority list (6D41)</span>
            </button>
          )}
          <span className={`${styles.poolMaxTag} tabular`}>
            189 max {poolCeiling.oldMax} → {poolCeiling.newMax}
          </span>
        </div>
      </div>

      {/* Interactive WHY strip: explains exact factor drivers for the inspected profile */}
      {inspectedRow && viewMode !== 'table' && (
        <div className={styles.whyBar}>
          <div className={styles.whyTop}>
            <div className={styles.whyIdentity}>
              <strong>{inspectedRow.label}</strong>
              <span className={`${styles.whyMeta} tabular`}>
                Rank {formatRank(inspectedRow.oldRank, inspectedRow.oldTied)} →{' '}
                {formatRank(inspectedRow.newRank, inspectedRow.newTied)} · {inspectedRow.oldTotal} (
                {inspectedRow.oldPct}%) →{' '}
                <span className="seriesNewText">
                  {inspectedRow.newTotal} ({inspectedRow.newPct}%)
                </span>
                {inspectedRow.isUser && userSubclass !== '189' ? ' (excl. pending nom.)' : ''}
              </span>
            </div>

            {inspectedRow.applicantId && (
              <button
                type="button"
                className={`${styles.loadSmallBtn} noPrint`}
                onClick={() => loadApplicantById(inspectedRow.applicantId!)}
              >
                Load in calculator
              </button>
            )}
          </div>

          <div className={styles.chipRow} aria-label="Factor changes driving this move">
            {inspectedRow.drivers.map((d) => (
              <span
                key={d.id}
                className={`${styles.chip} ${d.delta > 0 ? styles.chipGain : styles.chipLoss} tabular`}
              >
                {d.label} {d.delta > 0 ? `+${d.delta}` : d.delta}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Compact visual key (only when showing SVG dots/curves) */}
      {viewMode !== 'table' && !(viewMode === 'rank' && isMobile) && (
        <div className={styles.legend} aria-hidden="true">
          <span className={styles.legItem}>
            <span className={styles.dotOld} /> Current law
          </span>
          <span className={styles.legItem}>
            <span className={styles.dotNew} /> 1 Jul 2027
          </span>
          <span className={styles.legItem}>
            <span className={styles.lineGain} /> Pulls ahead
          </span>
          <span className={styles.legItem}>
            <span className={styles.lineFlat} /> Steady
          </span>
          <span className={styles.legItem}>
            <span className={styles.lineLoss} /> Loses ground
          </span>
        </div>
      )}

      {viewMode === 'table' ? (
        <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Applicant rank comparison table">
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Applicant</th>
                <th scope="col" className={styles.numCol}>
                  Rank shift
                </th>
                <th scope="col" className={styles.numCol}>
                  Current
                </th>
                <th scope="col" className={styles.numCol}>
                  1 Jul 2027
                </th>
                <th scope="col" className={styles.numCol}>
                  % of max
                </th>
                <th scope="col" className={`${styles.actCol} noPrint`}>
                  Try
                </th>
              </tr>
            </thead>
            <tbody>
              {rowsByNew.map((r) => {
                const badge = rankBadge(r);
                return (
                  <tr key={r.key} className={r.isUser ? styles.userTableRow : undefined}>
                    <th scope="row" className={styles.rowTh}>
                      <span className={styles.rowName}>{r.label}</span>
                      <span className={styles.rowDesc}>{r.summary}</span>
                    </th>
                    <td className={`${styles.numCol} tabular`}>
                      {formatRank(r.oldRank, r.oldTied)} → {formatRank(r.newRank, r.newTied)}{' '}
                      <span className={badge.cls}>{badge.text}</span>
                    </td>
                    <td className={`${styles.numCol} tabular`}>{r.oldTotal}</td>
                    <td className={`${styles.numCol} seriesNewText`}>{r.newTotal}</td>
                    <td className={`${styles.numCol} tabular`}>
                      {r.oldPct}% → {r.newPct}%{' '}
                      <span
                        className={
                          r.pctDiff >= 4
                            ? 'deltaPositive'
                            : r.pctDiff <= -4
                              ? 'deltaNegative'
                              : 'deltaZero'
                        }
                      >
                        ({r.pctDiff > 0 ? `+${r.pctDiff}%` : `${r.pctDiff}%`})
                      </span>
                    </td>
                    <td className={`${styles.actCol} noPrint`}>
                      {r.applicantId ? (
                        <button
                          type="button"
                          className={styles.loadBtn}
                          onClick={() => loadApplicantById(r.applicantId!)}
                        >
                          Load
                        </button>
                      ) : (
                        <span className={styles.youTag}>You</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.chartWrap} ref={containerRef}>
          {viewMode === 'rank' && isMobile ? (
            /* Clean mobile ranked list (no cramped side-by-side slopegraph on 390px) */
            <div className={styles.mobileList} role="list">
              {rowsByNew.map((r) => {
                const badge = rankBadge(r);
                const isSelected = inspectedRow?.key === r.key;
                return (
                  <button
                    key={r.key}
                    type="button"
                    role="listitem"
                    className={`${styles.mobileRow} ${r.isUser ? styles.mobileRowUser : ''} ${
                      isSelected ? styles.mobileRowSelected : ''
                    }`}
                    onClick={() => setSelectedKey(r.key)}
                  >
                    <div className={styles.mobileLeft}>
                      <span className={`${styles.mobileRank} tabular`}>
                        {formatRank(r.newRank, r.newTied)}
                      </span>
                      <span className={styles.mobileName}>{r.shortLabel}</span>
                    </div>
                    <div className={`${styles.mobileRight} tabular`}>
                      <span className={styles.mobileScores}>
                        {r.oldTotal} → <strong className="seriesNewText">{r.newTotal}</strong>
                      </span>
                      <span className={`${styles.mobileBadge} ${badge.cls}`}>{badge.text}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : viewMode === 'rank' ? (
            /* Desktop Slopegraph: Current rank (left) -> 1 July 2027 rank (right) */
            <svg
              width={width}
              height={svgHeight}
              role="img"
              aria-label={`Rank slopegraph comparing ${poolDef.label} applicants and your profile between current law and 1 July 2027.`}
              className={styles.svg}
            >
              <defs>
                <clipPath id={`slope-left-${uid}`}>
                  <rect x={34} y={0} width={Math.max(60, sideColW - 76)} height={svgHeight} />
                </clipPath>
                <clipPath id={`slope-right-${uid}`}>
                  <rect
                    x={channelRight + 40}
                    y={0}
                    width={Math.max(60, width - channelRight - 116)}
                    height={svgHeight}
                  />
                </clipPath>
              </defs>

              {/* Column headers */}
              <text x={8} y={16} className={styles.colHead}>
                Current law order
              </text>
              <text x={sideColW - 10} y={16} textAnchor="end" className={styles.colHeadMuted}>
                Pts
              </text>
              <text x={channelRight + 14} y={16} className={styles.colHeadNew}>
                1 July 2027 order
              </text>
              <text x={width - 6} y={16} textAnchor="end" className={styles.colHeadMuted}>
                Pts / shift
              </text>
              <line
                x1={0}
                y1={24}
                x2={width}
                y2={24}
                stroke="var(--border)"
                strokeWidth="1"
              />

              {/* Subtle guide rails */}
              <line
                x1={channelLeft}
                y1={topPad}
                x2={channelLeft}
                y2={svgHeight - 10}
                stroke="var(--border)"
                strokeWidth="1"
              />
              <line
                x1={channelRight}
                y1={topPad}
                x2={channelRight}
                y2={svgHeight - 10}
                stroke="var(--border)"
                strokeWidth="1"
              />

              {/* Connecting Bézier curves */}
              {orderedCurves.map((r) => {
                const y1 = topPad + r.oldSlot * rowH + rowH / 2;
                const y2 = topPad + r.newSlot * rowH + rowH / 2;
                const d = `M ${channelLeft} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${channelRight} ${y2}`;
                const isActive = activeKey === r.key;
                const dimmed = activeKey !== null && !isActive;

                return (
                  <g
                    key={`curve-${r.key}`}
                    onMouseEnter={() => setHoveredKey(r.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => setSelectedKey(r.key)}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Wide invisible hit target for easy hover */}
                    <path d={d} fill="none" stroke="transparent" strokeWidth={12} />
                    {(isActive || r.isUser) && (
                      <path
                        d={d}
                        fill="none"
                        stroke="var(--ground)"
                        strokeWidth={isActive ? 7 : 5.5}
                        opacity={dimmed ? 0.25 : 0.9}
                      />
                    )}
                    <path
                      d={d}
                      fill="none"
                      stroke={strokeForRow(r)}
                      strokeWidth={isActive ? 3.5 : r.isUser ? 3 : r.rankDiff !== 0 ? 2.1 : 1.5}
                      opacity={dimmed ? 0.18 : r.rankDiff === 0 && !r.isUser ? 0.65 : 0.95}
                    />
                  </g>
                );
              })}

              {/* Left and right row labels + anchor dots */}
              {rows.map((r) => {
                const yOld = topPad + r.oldSlot * rowH + rowH / 2;
                const yNew = topPad + r.newSlot * rowH + rowH / 2;
                const isActive = activeKey === r.key;
                const dimmed = activeKey !== null && !isActive;
                const badge = rankBadge(r);

                return (
                  <g
                    key={`nodes-${r.key}`}
                    onMouseEnter={() => setHoveredKey(r.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => setSelectedKey(r.key)}
                    style={{ cursor: 'pointer' }}
                    opacity={dimmed ? 0.35 : 1}
                  >
                    {/* Left row highlight */}
                    {(isActive || r.isUser) && (
                      <rect
                        x={0}
                        y={yOld - rowH / 2 + 2}
                        width={sideColW}
                        height={rowH - 4}
                        rx="4"
                        fill={r.isUser ? 'var(--series-new-tint)' : 'var(--surface)'}
                      />
                    )}

                    {/* Right row highlight */}
                    {(isActive || r.isUser) && (
                      <rect
                        x={channelRight + 8}
                        y={yNew - rowH / 2 + 2}
                        width={width - channelRight - 8}
                        height={rowH - 4}
                        rx="4"
                        fill={r.isUser ? 'var(--series-new-tint)' : 'var(--surface)'}
                      />
                    )}

                    {/* Left column text */}
                    <text x={8} y={yOld + 4} className={styles.rankText}>
                      {formatRank(r.oldRank, r.oldTied)}
                    </text>
                    <text
                      x={34}
                      y={yOld + 4}
                      clipPath={`url(#slope-left-${uid})`}
                      className={r.isUser ? styles.userLabel : styles.rowLabel}
                    >
                      {isCompactSlope ? r.compactLabel : r.shortLabel}
                    </text>
                    <text
                      x={sideColW - 10}
                      y={yOld + 4}
                      textAnchor="end"
                      className={r.isUser ? styles.userScoreOld : styles.scoreOld}
                    >
                      {r.oldTotal}
                    </text>
                    <circle
                      cx={channelLeft}
                      cy={yOld}
                      r={isActive || r.isUser ? 5 : 4}
                      fill="var(--ground)"
                      stroke="var(--ink)"
                      strokeWidth="2"
                    />

                    {/* Right column text */}
                    <circle
                      cx={channelRight}
                      cy={yNew}
                      r={isActive || r.isUser ? 5.5 : 4.4}
                      fill="var(--series-new-fill)"
                      stroke="var(--ground)"
                      strokeWidth="1.4"
                    />
                    <text x={channelRight + 14} y={yNew + 4} className={styles.rankText}>
                      {formatRank(r.newRank, r.newTied)}
                    </text>
                    <text
                      x={channelRight + 40}
                      y={yNew + 4}
                      clipPath={`url(#slope-right-${uid})`}
                      className={r.isUser ? styles.userLabel : styles.rowLabel}
                    >
                      {isCompactSlope ? r.compactLabel : r.shortLabel}
                    </text>
                    <text
                      x={width - 44}
                      y={yNew + 4}
                      textAnchor="end"
                      className={styles.scoreNew}
                    >
                      {r.newTotal}
                    </text>
                    <text
                      x={width - 6}
                      y={yNew + 4}
                      textAnchor="end"
                      className={`${styles.shiftText} ${badge.cls}`}
                    >
                      {badge.text}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            /* % of max normalized dumbbell: RIGHT = pulls ahead (teal), LEFT = loses ground (crimson)! */
            <svg
              width={width}
              height={svgHeight}
              role="img"
              aria-label="Share of maximum score comparison from 0% to 100% under current law versus 1 July 2027."
              className={styles.svg}
            >
              <defs>
                <clipPath id={`share-label-${uid}`}>
                  <rect x={0} y={0} width={shareLabelW - 10} height={svgHeight} />
                </clipPath>
              </defs>

              {shareTicks.map((t) => (
                <g key={t} transform={`translate(${shareX(t)}, 0)`}>
                  <line y1={topPad - 4} y2={svgHeight - 8} stroke="var(--border)" strokeWidth="1" />
                  <text y={18} textAnchor="middle" className={styles.tickText}>
                    {t}%
                  </text>
                </g>
              ))}

              {rowsByNew.map((r, idx) => {
                const y = topPad + idx * rowH;
                const cy = y + rowH / 2;
                const x1 = shareX(r.oldPct);
                const x2 = shareX(r.newPct);
                const isActive = activeKey === r.key;
                const stemColor =
                  r.pctDiff >= 4
                    ? 'var(--gain-fill)'
                    : r.pctDiff <= -4
                      ? 'var(--loss-fill)'
                      : 'var(--border-strong)';
                const diffStr =
                  r.pctDiff > 0 ? `+${r.pctDiff}%` : r.pctDiff < 0 ? `${r.pctDiff}%` : '0%';
                const diffClass =
                  r.pctDiff >= 4
                    ? styles.badgeGain
                    : r.pctDiff <= -4
                      ? styles.badgeLoss
                      : styles.badgeFlat;

                return (
                  <g
                    key={`share-${r.key}`}
                    onMouseEnter={() => setHoveredKey(r.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => setSelectedKey(r.key)}
                    style={{ cursor: 'pointer' }}
                  >
                    {(r.isUser || isActive) && (
                      <rect
                        x={0}
                        y={y + 2}
                        width={width}
                        height={rowH - 4}
                        rx="4"
                        fill={r.isUser ? 'var(--series-new-tint)' : 'var(--surface)'}
                      />
                    )}
                    <line
                      x1={0}
                      y1={y + rowH}
                      x2={width}
                      y2={y + rowH}
                      stroke="var(--border)"
                      strokeWidth="0.75"
                    />
                    <text
                      x={8}
                      y={cy + 4}
                      clipPath={`url(#share-label-${uid})`}
                      className={r.isUser ? styles.userLabel : styles.rowLabel}
                    >
                      {r.shortLabel}
                    </text>

                    {r.oldPct === r.newPct ? (
                      <>
                        <circle
                          cx={x1}
                          cy={cy}
                          r={5.8}
                          fill="var(--ground)"
                          stroke="var(--ink)"
                          strokeWidth="2"
                        />
                        <circle cx={x2} cy={cy} r={3.1} fill="var(--series-new-fill)" />
                      </>
                    ) : (
                      <>
                        <line
                          x1={x1}
                          y1={cy}
                          x2={x2}
                          y2={cy}
                          stroke={stemColor}
                          strokeWidth={r.isUser || isActive ? 3.5 : 2.5}
                          strokeLinecap="round"
                        />
                        <circle
                          cx={x1}
                          cy={cy}
                          r={4.5}
                          fill="var(--ground)"
                          stroke="var(--ink)"
                          strokeWidth="2"
                        />
                        <circle
                          cx={x2}
                          cy={cy}
                          r={5.2}
                          fill="var(--series-new-fill)"
                          stroke="var(--ground)"
                          strokeWidth="1.4"
                        />
                      </>
                    )}

                    <text x={width - 6} y={cy + 4} textAnchor="end" className={styles.shareRight}>
                      {isCompactShare ? (
                        <tspan className={diffClass}>{diffStr}</tspan>
                      ) : (
                        <>
                          {r.oldPct}%→{r.newPct}%{' '}
                          <tspan className={diffClass}>({diffStr})</tspan>
                        </>
                      )}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      )}
    </section>
  );
}
