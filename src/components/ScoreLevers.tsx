import type { ApplicantProfile } from '../data/pointsTables';
import type { ScoreLever } from '../lib/scoring';
import styles from './ScoreLevers.module.css';

interface ScoreLeversProps {
  levers: ScoreLever[];
  eligible: boolean;
  onApplyLever: (next: ApplicantProfile) => void;
  embedded?: boolean;
}

export function ScoreLevers({ levers, eligible, onApplyLever, embedded = false }: ScoreLeversProps) {
  const maxGain = Math.max(40, ...levers.map((l) => l.newGain));
  const profileLevers = levers.filter((l) => l.category === 'profile');
  const qualificationLevers = levers.filter((l) => l.category === 'qualification');
  const showGroupHeadings = profileLevers.length > 0 && qualificationLevers.length > 0;

  const renderGroup = (items: ScoreLever[], heading?: string) => (
    <div className={styles.group}>
      {heading && <h3 className={styles.groupHeading}>{heading}</h3>}
      <div className={styles.list} role="list">
        {items.map((lever) => {
          const newPct = Math.max(6, Math.round((lever.newGain / maxGain) * 100));
          const oldPct = lever.oldGain > 0 ? Math.max(4, Math.round((lever.oldGain / maxGain) * 100)) : 0;

          return (
            <div key={lever.id} className={styles.row} role="listitem">
              <div className={styles.info}>
                <div className={styles.labelRow}>
                  <span className={styles.label}>{lever.label}</span>
                  {lever.refItem && (
                    <a href={lever.refUrl} target="_blank" rel="noreferrer" className="itemLink">
                      {lever.refItem}
                    </a>
                  )}
                </div>
              </div>

              <div className={styles.barCol} aria-hidden="true">
                <div className={styles.barTrack}>
                  <div className={styles.barNew} style={{ width: `${newPct}%` }} />
                </div>
                {oldPct > 0 && (
                  <div className={styles.barTrackOld}>
                    <div className={styles.barOld} style={{ width: `${oldPct}%` }} />
                  </div>
                )}
              </div>

              <div className={styles.nums}>
                <span className="deltaPositive">+{lever.newGain}</span>
                <span className={`${styles.oldGain} tabular`}>to {lever.newScoreAfter}</span>
              </div>

              <div className={`${styles.actionCol} noPrint`}>
                <button
                  type="button"
                  className={styles.tryBtn}
                  onClick={() => onApplyLever(lever.nextProfile)}
                >
                  Apply
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      id={embedded ? undefined : 'levers'}
      className={embedded ? styles.embedded : styles.card}
      aria-label="Single ways to raise your 2027 score"
    >
      {!eligible ? (
        <p className={styles.empty}>Not eligible while age is outside 18–44.</p>
      ) : levers.length === 0 ? (
        <p className={styles.empty}>Already at maximum confirmed points for every factor.</p>
      ) : (
        <>
          <div className={styles.legend} aria-hidden="true">
            <span className={styles.legItem}>
              <span className={styles.swGain} /> Gain from 1 Jul 2027
            </span>
            <span className={styles.legItem}>
              <span className={styles.swOld} /> Gain under current law
            </span>
          </div>
          {showGroupHeadings ? (
            <div className={styles.groups}>
              {renderGroup(profileLevers, 'Near-term levers')}
              {renderGroup(qualificationLevers, 'New qualifications or occupation')}
            </div>
          ) : (
            renderGroup(levers)
          )}
        </>
      )}
    </section>
  );
}
