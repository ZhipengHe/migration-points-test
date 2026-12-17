import { useMemo, useState } from 'react';
import {
  DAY_BEFORE_REFORM,
  PASS_MARK,
  PEER_POOLS,
  REFORM_DATE,
  getPeerCeiling,
  inferPeerPool,
  type ApplicantProfile,
  type PeerPoolId,
} from '../data/pointsTables';
import {
  evaluatePeerPool,
  evaluateProfile,
  type ScoreLever,
  type ScoreResult,
} from '../lib/scoring';
import { useAnimatedNumber } from '../lib/useAnimatedNumber';
import { createShareUrl } from '../lib/urlState';
import { FactorBreakdown } from './FactorBreakdown';
import { PointsRuler } from './PointsRuler';
import { QueueReshuffle } from './QueueReshuffle';
import { ScoreLevers } from './ScoreLevers';
import { TimingComparison } from './TimingComparison';
import styles from './ScoreWorkspace.module.css';

interface ScoreWorkspaceProps {
  profile: ApplicantProfile;
  result: ScoreResult;
  levers: ScoreLever[];
  onChangeProfile: (next: ApplicantProfile) => void;
}

type DetailTab = 'breakdown' | 'timing' | 'levers' | 'profiles';

const WORKSPACE_POOL_ORDER: PeerPoolId[] = [
  'degree-sl1',
  'stem-phd',
  'tech-sl2',
  'trades-sl3',
  'overall',
];

function formatPlainTextSummary(
  profile: ApplicantProfile,
  result: ScoreResult,
  peerSummary: {
    poolLabel: string;
    oldMax: number;
    newMax: number;
    oldPct: number;
    newPct: number;
    maxTag: string;
  },
  standingLabel: string,
  levers: ScoreLever[],
  shareUrl: string,
): string {
  const header = [
    `Australian Skilled Migration Points Test (Subclass ${profile.subclass})`,
    `Age ${result.age} on ${profile.invitationDate} | Peers: ${peerSummary.poolLabel}`,
    '',
  ];

  if (!result.eligible) {
    return [...header, result.ineligibilityReason ?? 'Not eligible at this age.', '', shareUrl].join('\n');
  }

  const factorLines = result.lines.map((l) => {
    const d = l.delta > 0 ? `+${l.delta}` : String(l.delta);
    const pendingNote = l.pendingNewPoints > 0 ? ` (+${l.pendingNewPoints} pending)` : '';
    const ref = l.newRef.item ? ` [${l.newRef.item}]` : '';
    return `- ${l.label}: ${l.oldPoints} -> ${l.newPoints}${pendingNote} (${d})${ref}`;
  });

  const leverLines = levers
    .slice(0, 3)
    .map((lv) => `- ${lv.label}: +${lv.newGain} pts (to ${lv.newScoreAfter})`);

  return [
    ...header,
    `Standing: ${standingLabel}`,
    `Current law: ${result.oldTotal} pts (${peerSummary.oldPct}% of ${peerSummary.oldMax} ${peerSummary.maxTag})`,
    `1 July 2027: ${result.newTotal} pts (${peerSummary.newPct}% of ${peerSummary.newMax} ${peerSummary.maxTag})${
      result.pendingNewPoints > 0 ? ` + ${result.pendingNewPoints} pending (up to ${result.newTotalWithPending})` : ''
    }`,
    `Shift: ${result.delta >= 0 ? `+${result.delta}` : result.delta} pts`,
    '',
    'Breakdown:',
    ...factorLines,
    ...(leverLines.length > 0 ? ['', 'Top gains (2027):', ...leverLines] : []),
    '',
    shareUrl,
    'General information only, not migration advice (F2026L01742 & Home Affairs).',
  ].join('\n');
}

export function ScoreWorkspace({
  profile,
  result,
  levers,
  onChangeProfile,
}: ScoreWorkspaceProps) {
  const [detailTab, setDetailTab] = useState<DetailTab>('breakdown');
  const [copyFeedback, setCopyFeedback] = useState<'link' | 'summary' | null>(null);

  const inferredPool = inferPeerPool(profile);
  const [poolOverride, setPoolOverride] = useState<{
    basePool: PeerPoolId;
    selected: PeerPoolId;
  } | null>(null);
  const activePool: PeerPoolId =
    poolOverride && poolOverride.basePool === inferredPool ? poolOverride.selected : inferredPool;

  const handleSelectPool = (poolId: PeerPoolId) => {
    if (poolId === inferredPool) {
      setPoolOverride(null);
    } else {
      setPoolOverride({ basePool: inferredPool, selected: poolId });
    }
  };

  const activePoolDef = PEER_POOLS.find((p) => p.id === activePool) ?? PEER_POOLS[0];
  const rawPeerCeiling = getPeerCeiling(profile.subclass, activePool);
  const peerOldMax = Math.max(rawPeerCeiling.oldMax, result.oldTotal);
  const peerNewMax = Math.max(rawPeerCeiling.newMax, result.newTotal);
  const peerOldPct = Math.round((result.oldTotal / peerOldMax) * 100);
  const peerNewPct = Math.round((result.newTotal / peerNewMax) * 100);

  const animatedOld = useAnimatedNumber(result.oldTotal);
  const animatedNew = useAnimatedNumber(result.newTotal);
  const animatedDelta = useAnimatedNumber(result.delta);

  const cohortScores = useMemo(
    () => evaluatePeerPool(activePool).map((s) => s.newTotal),
    [activePool],
  );

  const printBefore = useMemo(
    () => evaluateProfile({ ...profile, invitationDate: DAY_BEFORE_REFORM }),
    [profile],
  );
  const printAfter = useMemo(
    () => evaluateProfile({ ...profile, invitationDate: REFORM_DATE }),
    [profile],
  );

  const pctDelta = peerNewPct - peerOldPct;
  const pctSigned = pctDelta > 0 ? `+${pctDelta}%` : `${pctDelta}%`;
  const shareNoun = activePool === 'overall' ? 'Max share' : 'Peer share';
  const deltaPrefix = animatedDelta > 0 ? '+' : '';
  const deltaClass =
    result.delta > 0 ? 'deltaPositive' : result.delta < 0 ? 'deltaNegative' : 'deltaZero';

  let standingTone: 'gain' | 'neutral' | 'loss' = 'neutral';
  let standingLabel = `${shareNoun} ${pctSigned} (steady)`;
  if (result.delta < 0) {
    standingTone = 'loss';
    standingLabel = `Lower score (${pctSigned} ${shareNoun.toLowerCase()})`;
  } else if (pctDelta >= 4) {
    standingTone = 'gain';
    standingLabel = `${shareNoun} ${pctSigned} (pulls ahead)`;
  } else if (pctDelta <= -4) {
    standingTone = 'loss';
    standingLabel = `${shareNoun} ${pctSigned} (loses ground)`;
  }

  const triggerFeedback = (kind: 'link' | 'summary') => {
    setCopyFeedback(kind);
    window.setTimeout(() => setCopyFeedback((curr) => (curr === kind ? null : curr)), 2200);
  };

  const handleCopyLink = async () => {
    try {
      const shareUrl = await createShareUrl(profile);
      await navigator.clipboard.writeText(shareUrl);
      triggerFeedback('link');
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopySummary = async () => {
    try {
      const shareUrl = await createShareUrl(profile);
      const text = formatPlainTextSummary(
        profile,
        result,
        {
          poolLabel: activePoolDef.label,
          oldMax: peerOldMax,
          newMax: peerNewMax,
          oldPct: peerOldPct,
          newPct: peerNewPct,
          maxTag: rawPeerCeiling.maxTag,
        },
        standingLabel,
        levers,
        shareUrl,
      );
      await navigator.clipboard.writeText(text);
      triggerFeedback('summary');
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className={styles.workspace}>
      <div className="srOnly" aria-live="polite" aria-atomic="true">
        {result.eligible
          ? `Subclass ${profile.subclass}: ${result.oldTotal} points today, ${result.newTotal} confirmed points from 1 July 2027. ${standingLabel}.`
          : result.ineligibilityReason}
      </div>

      {/* Screen view */}
      <div className="screenOnly">
        <div className={styles.stackInner}>
          <div className={styles.topPanel}>
            {result.eligible && (
              <div className={`${styles.peerBar} noPrint`} role="group" aria-label="Occupation peer benchmark">
                <span className={styles.peerLabel}>Peer benchmark</span>
                <div className={styles.peerPills}>
                  {WORKSPACE_POOL_ORDER.map((id) => {
                    const p = PEER_POOLS.find((pool) => pool.id === id)!;
                    const isActive = activePool === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={isActive}
                        title={p.examples}
                        className={`${styles.peerBtn} ${isActive ? styles.peerBtnActive : ''}`}
                        onClick={() => handleSelectPool(id)}
                      >
                        {p.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!result.eligible ? (
              <div className={styles.ineligibleBox} role="alert">
                <h2 className={styles.ineligibleHeading}>Not eligible at age {result.age}</h2>
                <p className={styles.ineligibleBody}>Must be 18–44 at invitation.</p>
              </div>
            ) : (
              <div className={styles.scoresGrid}>
                {/* Current law */}
                <div className={styles.metric}>
                  <div className={styles.metricLabel}>
                    <span className={styles.dotOld} aria-hidden="true" /> Current law
                  </div>
                  <div className={`scoreNumeral ${styles.bigNum}`}>{animatedOld}</div>
                  <div className={styles.meterBlock}>
                    <div className={styles.meterTrack} aria-hidden="true">
                      <div
                        className={styles.meterFillOld}
                        style={{ width: `${Math.min(100, peerOldPct)}%` }}
                      />
                    </div>
                    <span className={`${styles.meterLabel} tabular`}>
                      {peerOldPct}% of {peerOldMax} {rawPeerCeiling.maxTag}
                      {!result.oldPassesMin ? ` · below ${PASS_MARK}` : ''}
                    </span>
                  </div>
                </div>

                {/* From 1 July 2027 */}
                <div className={styles.metric}>
                  <div className={styles.metricLabel}>
                    <span className={styles.dotNew} aria-hidden="true" /> 1 July 2027
                  </div>
                  <div className={`scoreNumeral ${styles.bigNumNew}`}>{animatedNew}</div>
                  <div className={styles.meterBlock}>
                    <div className={styles.meterTrack} aria-hidden="true">
                      <div
                        className={styles.meterFillNew}
                        style={{ width: `${Math.min(100, peerNewPct)}%` }}
                      />
                    </div>
                    <span className={`${styles.meterLabel} tabular`}>
                      {peerNewPct}% of {peerNewMax} {rawPeerCeiling.maxTag}
                    </span>
                  </div>
                </div>

                {/* Shift & standing pill */}
                <div className={styles.metric}>
                  <div className={styles.metricLabel}>Shift</div>
                  <div className={`scoreNumeral ${styles.bigDelta} ${deltaClass}`}>
                    {deltaPrefix}
                    {animatedDelta}
                  </div>
                  <div className={styles.standingWrap}>
                    <span
                      className={`${styles.standingPill} ${
                        standingTone === 'gain'
                          ? styles.pillGain
                          : standingTone === 'loss'
                            ? styles.pillLoss
                            : styles.pillNeutral
                      }`}
                    >
                      {standingLabel}
                    </span>
                    {result.pendingNewPoints > 0 && (
                      <span className="pendingBadge">
                        +{result.pendingNewPoints} pending ({result.newTotalWithPending})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className={styles.rulerArea}>
              <PointsRuler
                oldScore={result.oldTotal}
                newScore={result.newTotal}
                pendingNewPoints={result.pendingNewPoints}
                oldCeiling={peerOldMax}
                newCeiling={peerNewMax}
                maxTag={rawPeerCeiling.maxTag}
                cohortNewScores={cohortScores}
                eligible={result.eligible}
              />
            </div>

            <div className={styles.resultFooter}>
              <span className={styles.cutoffTag}>2027 pass mark &amp; cut-offs TBA</span>

              <div className={styles.exportRow} aria-label="Save or share this result">
                <button type="button" className={styles.exportBtn} onClick={handleCopyLink}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  <span>{copyFeedback === 'link' ? 'Copied' : 'Link'}</span>
                </button>
                <button type="button" className={styles.exportBtn} onClick={handleCopySummary}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  <span>{copyFeedback === 'summary' ? 'Copied' : 'Summary'}</span>
                </button>
                <button type="button" className={styles.exportBtn} onClick={() => window.print()}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <polyline points="6 9 6 2 18 2 18 9" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect x="6" y="14" width="12" height="8" />
                  </svg>
                  <span>PDF</span>
                </button>
              </div>
            </div>
          </div>

          <div className={styles.tabsShell}>
            <div className={styles.tabBar} role="tablist" aria-label="Profile analysis">
              {(
                [
                  { id: 'breakdown', label: 'Breakdown' },
                  { id: 'timing', label: 'Before vs after' },
                  { id: 'levers', label: `Gain points (${levers.length})` },
                  { id: 'profiles', label: 'Queue rank' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={detailTab === t.id}
                  className={`${styles.tab} ${detailTab === t.id ? styles.tabActive : ''}`}
                  onClick={() => setDetailTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className={styles.tabBody}>
              {detailTab === 'breakdown' && <FactorBreakdown result={result} embedded />}
              {detailTab === 'timing' && <TimingComparison profile={profile} embedded />}
              {detailTab === 'levers' && (
                <ScoreLevers levers={levers} eligible={result.eligible} onApplyLever={onChangeProfile} embedded />
              )}
              {detailTab === 'profiles' && (
                <QueueReshuffle
                  userProfile={profile}
                  userResult={result}
                  userSubclass={profile.subclass}
                  invitationDate={profile.invitationDate}
                  poolId={activePool}
                  onChangePool={handleSelectPool}
                  onLoadSample={onChangeProfile}
                  embedded
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated clean 1-page printable report */}
      <article className={`${styles.printReport} printOnly`}>
        <div className={styles.printHeader}>
          <h2>Australian Skilled Migration Points Summary (Subclass {profile.subclass})</h2>
          <p>
            Current Schedule 6D vs 1 July 2027 (F2026L01742) | Age {result.age} on {profile.invitationDate}
          </p>
        </div>

        {result.eligible ? (
          <>
            <div className={styles.printScores}>
              <div>
                <span>Current law</span>
                <strong>{result.oldTotal} pts</strong>
                <small>{peerOldPct}% of {peerOldMax} {rawPeerCeiling.maxTag}</small>
              </div>
              <div>
                <span>From 1 July 2027</span>
                <strong>
                  {result.newTotal} pts
                  {result.pendingNewPoints > 0 ? ` (+${result.pendingNewPoints} pending)` : ''}
                </strong>
                <small>{peerNewPct}% of {peerNewMax} {rawPeerCeiling.maxTag}</small>
              </div>
              <div>
                <span>Timing (30 Jun vs 1 Jul 2027)</span>
                <strong>
                  {printBefore.oldTotal} → {printAfter.newTotal}
                </strong>
                <small>
                  Age {printBefore.age} vs Age {printAfter.age} ({standingLabel})
                </small>
              </div>
            </div>

            <table className={styles.printTable}>
              <thead>
                <tr>
                  <th>Factor</th>
                  <th>Detail</th>
                  <th>Current</th>
                  <th>1 Jul 2027</th>
                  <th>Change</th>
                  <th>Item</th>
                </tr>
              </thead>
              <tbody>
                {result.lines.map((line) => (
                  <tr key={line.id}>
                    <td>{line.label}</td>
                    <td>{line.detail}</td>
                    <td>{line.oldPoints}</td>
                    <td>
                      {line.newPoints}
                      {line.pendingNewPoints > 0 ? ` (+${line.pendingNewPoints})` : ''}
                    </td>
                    <td>{line.delta > 0 ? `+${line.delta}` : line.delta}</td>
                    <td>{line.newRef.item ?? (line.isRemoved ? 'Removed' : '0')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={2}>Confirmed total</td>
                  <td>{result.oldTotal}</td>
                  <td>
                    {result.newTotal}
                    {result.pendingNewPoints > 0 ? ` (+${result.pendingNewPoints})` : ''}
                  </td>
                  <td>{result.delta > 0 ? `+${result.delta}` : result.delta}</td>
                  <td>Sch 6D</td>
                </tr>
              </tfoot>
            </table>

            {levers.length > 0 && (
              <div className={styles.printLevers}>
                <h3>Top ways to raise 2027 score</h3>
                <ul>
                  {levers.slice(0, 4).map((lv) => (
                    <li key={lv.id}>
                      <strong>{lv.label}:</strong> +{lv.newGain} pts (to {lv.newScoreAfter})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <p>{result.ineligibilityReason}</p>
        )}

        <p className={styles.printFooter}>
          General information only, not migration advice. Personal migration advice in Australia can only be given by a
          registered migration agent or lawyer. Source: F2026L01742 and Department of Home Affairs.
        </p>
      </article>
    </div>
  );
}
