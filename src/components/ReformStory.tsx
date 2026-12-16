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
        <span className={styles.ceilingTag}>Ranked by occupation, not one global queue</span>
      </div>

      {/* Visual 1: WHY (diverging bar chart split by universal vs occupation-dependent shifts) */}
      <PolicyShiftChart profile={profile} userAge={result.age} />

      {/* Visual 2: WHO (all-types surface view vs same-occupation peer pools) */}
      <QueueReshuffle
        userProfile={profile}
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
