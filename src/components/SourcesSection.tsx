import { SOURCES } from '../data/pointsTables';
import styles from './SourcesSection.module.css';

interface SourcesSectionProps {
  detailed?: boolean;
}

export function SourcesSection({ detailed = false }: SourcesSectionProps) {
  return (
    <footer id="sources" className={styles.footer} aria-label="Sources, attribution, and legal notice">
      <div className={styles.inner}>
        {detailed && (
          <div className={styles.rulesStrip}>
            <h2 className={styles.colHeading}>Legislative notes</h2>
            <dl className={styles.notesGrid}>
              <div className={styles.noteItem}>
                <dt>Pass mark</dt>
                <dd>65 is current (IMMI 18/067). 2027 pass mark and cut-offs TBA.</dd>
              </div>
              <div className={styles.noteItem}>
                <dt>Part 6D.4 cap</dt>
                <dd>Priority skills (6D41) and Doctorate (6D42) do not stack under reg 2.26AC(4).</dd>
              </div>
              <div className={styles.noteItem}>
                <dt>Unpublished lists</dt>
                <dd>Priority occupations (reg 2.29) and State Groups 1–5 (reg 2.30).</dd>
              </div>
              <div className={styles.noteItem}>
                <dt>Partner * rule</dt>
                <dd>Old 10 pts requires a skills assessment; competent English alone is 5. Item 6D89 confirmed at 5 pts.</dd>
              </div>
            </dl>
          </div>
        )}

        <div className={styles.columns}>
          {/* Column 1: Brand, author & repository */}
          <div className={styles.col}>
            <div className={styles.brandRow}>
              <span className={styles.brandMark} aria-hidden="true">
                <span className={styles.markOld} />
                <span className={styles.markNew} />
              </span>
              <span className={styles.brandName}>Skilled Visa Points</span>
            </div>
            <p className={styles.tagline}>
              Current Schedule 6D vs 1 July 2027 (Subclass 189, 190 &amp; 491)
            </p>
            <div className={styles.privacyLine}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
              <span>100% local &amp; offline · no data leaves your browser</span>
            </div>
            <div className={styles.makerLinks}>
              <span>
                Built by{' '}
                <a href={SOURCES.author.url} target="_blank" rel="noreferrer" className={styles.strongLink}>
                  {SOURCES.author.name}
                </a>
              </span>
              <span className={styles.dot} aria-hidden="true">
                ·
              </span>
              <a
                href={SOURCES.repository.url}
                target="_blank"
                rel="noreferrer"
                className={styles.repoLink}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                </svg>
                <span>GitHub</span>
              </a>
            </div>
          </div>

          {/* Column 2: Primary sources */}
          <div className={styles.col}>
            <h2 className={styles.colHeading}>Official sources</h2>
            <ul className={styles.linkList}>
              <li>
                <a href={SOURCES.newRegulation.url} target="_blank" rel="noreferrer">
                  F2026L01742 (1 July 2027 reform)
                </a>
              </li>
              <li>
                <a href={SOURCES.migrationRegulations.url} target="_blank" rel="noreferrer">
                  Migration Regulations 1994 (Schedule 6D)
                </a>
              </li>
              <li>
                Home Affairs: Subclass{' '}
                <a href={SOURCES.homeAffairs189.url} target="_blank" rel="noreferrer">
                  189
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

          {/* Column 3: Data status */}
          <div className={styles.col}>
            <h2 className={styles.colHeading}>Data status</h2>
            <ul className={styles.metaList}>
              <li>
                <span className={styles.metaKey}>Checked</span>
                <span className="tabular">{SOURCES.lastChecked}</span>
              </li>
              <li>
                <span className={styles.metaKey}>2027 pass mark</span>
                <span>TBA</span>
              </li>
              <li>
                <span className={styles.metaKey}>Priority &amp; state lists</span>
                <span>Pending</span>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.legalBar}>
          <p className={styles.disclaimer}>
            General information only, not migration advice. Personal migration advice in Australia can only be given by
            a registered migration agent or lawyer.
          </p>
        </div>
      </div>
    </footer>
  );
}
