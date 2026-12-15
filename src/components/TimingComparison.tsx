import { useId, useState } from 'react';
import {
  DAY_BEFORE_REFORM,
  PASS_MARK,
  REFORM_DATE,
  type ApplicantProfile,
} from '../data/pointsTables';
import { computeCohortRank, evaluateProfile } from '../lib/scoring';
import styles from './TimingComparison.module.css';

interface TimingComparisonProps {
  profile: ApplicantProfile;
  embedded?: boolean;
}

export function TimingComparison({ profile, embedded = false }: TimingComparisonProps) {
  const uid = useId();
  const [beforeDate, setBeforeDate] = useState(DAY_BEFORE_REFORM);
  const [afterDate, setAfterDate] = useState(REFORM_DATE);

  const beforeEval = evaluateProfile({ ...profile, invitationDate: beforeDate });
  const afterEval = evaluateProfile({ ...profile, invitationDate: afterDate });

  const pctDiff = afterEval.newCeilingPct - beforeEval.oldCeilingPct;
  const beforeRank = computeCohortRank(beforeEval.oldTotal, 'old');
  const afterRank = computeCohortRank(afterEval.newTotal, 'new');
  const ageChanged = beforeEval.age !== afterEval.age;
  const ageBeforeLine = beforeEval.lines.find((l) => l.id === 'age');
  const ageAfterLine = afterEval.lines.find((l) => l.id === 'age');
  const ageNewBefore = ageBeforeLine?.newPoints ?? 0;
  const ageNewAfter = ageAfterLine?.newPoints ?? 0;
  const birthdayImpact = !afterEval.eligible
    ? 'loss'
    : ageNewAfter < ageNewBefore
      ? 'loss'
      : ageNewAfter > ageNewBefore
        ? 'gain'
        : 'neutral';

  return (
    <section
      id={embedded ? undefined : 'timing'}
      className={embedded ? styles.embedded : styles.card}
      aria-label="Before vs after 1 July 2027"
    >
      {ageChanged && (
        <div
          className={`${styles.birthdayFlag} ${
            birthdayImpact === 'loss'
              ? styles.birthdayLoss
              : birthdayImpact === 'gain'
                ? styles.birthdayGain
                : styles.birthdayNeutral
          }`}
        >
          Birthday between dates: Age {beforeEval.age} → {afterEval.age}
          {!afterEval.eligible
            ? ' (turns 45: ineligible)'
            : ageNewAfter !== ageNewBefore
              ? ` (${ageNewAfter - ageNewBefore > 0 ? `+${ageNewAfter - ageNewBefore}` : ageNewAfter - ageNewBefore} age pts in 2027)`
              : ' (same age band)'}
        </div>
      )}

      <div className={styles.compareGrid}>
        <div className={styles.side}>
          <div className={styles.sideTop}>
            <div>
              <div className={styles.sideTitle}>Before 1 July 2027</div>
              <span className={`${styles.ageTag} tabular`}>Age {beforeEval.age}</span>
            </div>
            <label className={`${styles.inlineDateWrap} noPrint`} htmlFor={`${uid}-before`}>
              <span className="srOnly">Date before 1 July 2027</span>
              <input
                id={`${uid}-before`}
                type="date"
                max="2027-06-30"
                value={beforeDate}
                onChange={(e) => e.target.value && setBeforeDate(e.target.value)}
                className={styles.dateInput}
              />
            </label>
          </div>

          {beforeEval.eligible ? (
            <>
              <div className={`scoreNumeral ${styles.bigNum}`}>{beforeEval.oldTotal}</div>
              <dl className={styles.metrics}>
                <div>
                  <dt>Current pass mark ({PASS_MARK})</dt>
                  <dd>{beforeEval.oldPassesMin ? 'Met' : 'Not met'}</dd>
                </div>
                <div>
                  <dt>Share of max ({beforeEval.oldCeiling})</dt>
                  <dd className="tabular">{beforeEval.oldCeilingPct}%</dd>
                </div>
                <div>
                  <dt>Age points</dt>
                  <dd className="tabular">{ageBeforeLine?.oldPoints ?? 0}</dd>
                </div>
                <div>
                  <dt>Rank (12 profiles)</dt>
                  <dd className="tabular">#{beforeRank.rank}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className={styles.ineligible}>Not eligible (age {beforeEval.age})</p>
          )}
        </div>

        <div className={`${styles.side} ${styles.sideNew}`}>
          <div className={styles.sideTop}>
            <div>
              <div className={styles.sideTitle}>From 1 July 2027</div>
              <span className={`${styles.ageTag} tabular`}>Age {afterEval.age}</span>
            </div>
            <label className={`${styles.inlineDateWrap} noPrint`} htmlFor={`${uid}-after`}>
              <span className="srOnly">Date on or after 1 July 2027</span>
              <input
                id={`${uid}-after`}
                type="date"
                min="2027-07-01"
                value={afterDate}
                onChange={(e) => e.target.value && setAfterDate(e.target.value)}
                className={styles.dateInput}
              />
            </label>
          </div>

          {afterEval.eligible ? (
            <>
              <div className={`scoreNumeral ${styles.bigNumNew}`}>
                {afterEval.newTotal}
                {afterEval.pendingNewPoints > 0 && (
                  <span className={styles.pendingPlus}> +{afterEval.pendingNewPoints}</span>
                )}
              </div>
              <dl className={styles.metrics}>
                <div>
                  <dt>2027 pass mark</dt>
                  <dd>TBA</dd>
                </div>
                <div>
                  <dt>Share of max ({afterEval.newCeiling})</dt>
                  <dd className="tabular">
                    {afterEval.newCeilingPct}%{' '}
                    <span className={pctDiff > 0 ? 'deltaPositive' : pctDiff < 0 ? 'deltaNegative' : 'deltaZero'}>
                      ({pctDiff > 0 ? `+${pctDiff}%` : pctDiff < 0 ? `${pctDiff}%` : 'same'})
                    </span>
                  </dd>
                </div>
                <div>
                  <dt>Age points</dt>
                  <dd className="tabular">{ageAfterLine?.newPoints ?? 0}</dd>
                </div>
                <div>
                  <dt>Rank (12 profiles)</dt>
                  <dd className="tabular">#{afterRank.rank}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className={styles.ineligible}>Not eligible (age {afterEval.age})</p>
          )}
        </div>
      </div>
    </section>
  );
}
