import type { ScoreResult } from '../lib/scoring';
import styles from './MobileScoreBar.module.css';

interface MobileScoreBarProps {
  result: ScoreResult;
}

export function MobileScoreBar({ result }: MobileScoreBarProps) {
  const deltaStr = result.delta > 0 ? `+${result.delta}` : String(result.delta);
  const deltaClass =
    result.delta > 0 ? 'deltaPositive' : result.delta < 0 ? 'deltaNegative' : 'deltaZero';

  return (
    <div className={`${styles.bar} noPrint`} aria-label="Live points summary">
      <div className={styles.inner}>
        {result.eligible ? (
          <>
            <div className={styles.item}>
              <span className={styles.label}>Current</span>
              <span className={`${styles.num} tabular`}>{result.oldTotal}</span>
            </div>
            <div className={styles.sep} aria-hidden="true" />
            <div className={styles.item}>
              <span className={styles.label}>1 Jul 2027</span>
              <span className={`${styles.numNew} tabular`}>
                {result.newTotal}
                {result.pendingNewPoints > 0 && (
                  <span className={styles.pending}>+{result.pendingNewPoints}</span>
                )}
              </span>
            </div>
            <div className={styles.sep} aria-hidden="true" />
            <div className={styles.item}>
              <span className={styles.label}>Change</span>
              <span className={`${styles.delta} ${deltaClass}`}>{deltaStr}</span>
            </div>
          </>
        ) : (
          <div className={styles.ineligible}>Age {result.age}: not eligible (must be 18 to 44)</div>
        )}
      </div>
    </div>
  );
}
