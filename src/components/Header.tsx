import { useEffect, useState } from 'react';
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
