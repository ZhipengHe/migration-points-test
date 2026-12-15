import type { ApplicantProfile } from '../data/pointsTables';
import type { ScoreResult } from '../lib/scoring';
import { AgeStepChart } from './AgeStepChart';
import { PolicyShiftChart } from './PolicyShiftChart';
import { QueueReshuffle } from './QueueReshuffle';
import styles from './ReformStory.module.css';

interface ReformStoryProps {
  profile: ApplicantProfile;
  result: ScoreResult;
  onLoadAndJumpToCalculator: (next: ApplicantProfile) => void;
}

export function ReformStory({
  profile,
  result,
  onLoadAndJumpToCalculator,
}: ReformStoryProps) {
  return (
    <div className={styles.story}>
      <div className={styles.headRow}>
        <h1 className={styles.title}>Who wins &amp; loses on 1&nbsp;July&nbsp;2027</h1>
        <span className={styles.ceilingTag}>189 ceiling: 130 → 180</span>
      </div>

      {/* Visual 1: WHY (diverging bar chart of every factor boost vs cut) */}
      <PolicyShiftChart profile={profile} userAge={result.age} />

      {/* Visual 2: WHO (queue reshuffle slopegraph + % of max + interactive factor drivers) */}
      <QueueReshuffle
        userResult={result}
        userSubclass={profile.subclass}
        invitationDate={profile.invitationDate}
        onLoadSample={onLoadAndJumpToCalculator}
      />

      {/* Visual 3: THE AGE CLIFF (continuous step reversal from 18 to 45) */}
      <AgeStepChart userAge={result.age} />
    </div>
  );
}
