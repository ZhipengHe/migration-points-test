import { useEffect, useState } from 'react';
import { SOURCES } from '../data/pointsTables';
import {
  getResolvedTheme,
  getStoredTheme,
  subscribeThemeChanges,
  toggleColorScheme,
  type ResolvedTheme,
  type StoredTheme,
} from '../lib/theme';
import styles from './Header.module.css';

export type ActiveView = 'calculator' | 'impact' | 'rules';

interface HeaderProps {
  activeView: ActiveView;
  onChangeView: (view: ActiveView) => void;
}

const VIEWS: Array<{ id: ActiveView; label: string }> = [
  { id: 'calculator', label: 'My Score' },
  { id: 'impact', label: 'Who Wins & Loses' },
  { id: 'rules', label: 'Official Rules' },
];

export function Header({ activeView, onChangeView }: HeaderProps) {
  const [resolved, setResolved] = useState<ResolvedTheme>(() => getResolvedTheme());
  const [stored, setStored] = useState<StoredTheme>(() => getStoredTheme());

  useEffect(() => {
    return subscribeThemeChanges((nextResolved, nextStored) => {
      setResolved(nextResolved);
      setStored(nextStored);
    });
  }, []);

  const handleThemeToggle = () => {
    const next = toggleColorScheme();
    setResolved(next.resolved);
    setStored(next.stored);
  };

  return (
    <header className={`${styles.header} noPrint`}>
      <div className={styles.accentBar} aria-hidden="true" />
      <div className={styles.inner}>
        <button
          type="button"
          className={styles.brand}
          onClick={() => onChangeView('calculator')}
        >
          <span className={styles.brandMark} aria-hidden="true">
            <span className={styles.markOld} />
            <span className={styles.markNew} />
          </span>
          <span className={styles.brandTitle}>Skilled Visa Points</span>
        </button>

        <nav className={styles.tabs} aria-label="Main views">
          {VIEWS.map((view) => (
            <button
              key={view.id}
              type="button"
              className={`${styles.tabBtn} ${activeView === view.id ? styles.tabActive : ''}`}
              aria-current={activeView === view.id ? 'page' : undefined}
              onClick={() => onChangeView(view.id)}
            >
              {view.label}
            </button>
          ))}
        </nav>

        <div className={styles.actions}>
          <a
            href={SOURCES.repository.url}
            target="_blank"
            rel="noreferrer"
            className={styles.iconBtn}
            aria-label="View source on GitHub"
            title="View source on GitHub"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
          </a>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={handleThemeToggle}
            aria-label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={
              stored === null
                ? `Following system (${resolved}). Click to switch.`
                : `Pinned to ${stored}. Click to switch.`
            }
          >
            {resolved === 'dark' ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
