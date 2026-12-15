import { SOURCES } from '../data/pointsTables';
import styles from './SourcesSection.module.css';

interface SourcesSectionProps {
  detailed?: boolean;
}

export function SourcesSection({ detailed = false }: SourcesSectionProps) {
  return (
    <footer id="sources" className={styles.footer} aria-label="Sources and disclaimer">
      <div className={styles.inner}>
        {detailed && (
          <div className={styles.grid}>
            <div>
              <h2 className={styles.subhead}>Primary legislation</h2>
              <ul className={styles.list}>
                <li>
                  <a href={SOURCES.newRegulation.url} target="_blank" rel="noreferrer">
                    F2026L01742 (1 July 2027 Schedule 6D)
                  </a>
                </li>
                <li>
                  <a href={SOURCES.migrationRegulations.url} target="_blank" rel="noreferrer">
                    Migration Regulations 1994 (reg 2.26AC, reg 2.31)
                  </a>
                </li>
                <li>
                  <a href={SOURCES.homeAffairs189.url} target="_blank" rel="noreferrer">
                    Home Affairs 189
                  </a>
                  {' · '}
                  <a href={SOURCES.homeAffairs190.url} target="_blank" rel="noreferrer">
                    190
                  </a>
                  {' · '}
                  <a href={SOURCES.homeAffairs491.url} target="_blank" rel="noreferrer">
                    491
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className={styles.subhead}>Key rules &amp; pending items</h2>
              <ul className={styles.list}>
                <li>
                  <strong>Pass mark:</strong> 65 is current (IMMI 18/067); 2027 pass mark &amp; cut-offs TBA.
                </li>
                <li>
                  <strong>Part 6D.4 cap:</strong> Priority skills (6D41) &amp; Doctorate (6D42) do not stack under reg
                  2.26AC(4).
                </li>
                <li>
                  <strong>Unpublished lists:</strong> Priority occupations (reg 2.29) &amp; State Groups 1–5 (reg 2.30).
                </li>
                <li>
                  <strong>Partner * rule:</strong> Old 10 pts requires a skills assessment; competent English alone is
                  5. Item 6D89 confirmed at 5 pts.
                </li>
              </ul>
            </div>
          </div>
        )}

        <div className={styles.compactBar}>
          <p className={styles.disclaimer}>
            General information only, not migration advice. Personal migration advice in Australia can only be given by
            a registered migration agent or lawyer.
          </p>
          <div className={styles.links}>
            <a href={SOURCES.newRegulation.url} target="_blank" rel="noreferrer">
              F2026L01742
            </a>
            <a href={SOURCES.homeAffairs189.url} target="_blank" rel="noreferrer">
              Home Affairs
            </a>
            <span>Checked {SOURCES.lastChecked}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
