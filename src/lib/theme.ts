const STORAGE_KEY = 'color-scheme';

export type StoredTheme = 'light' | 'dark' | null;
export type ResolvedTheme = 'light' | 'dark';

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredTheme(): StoredTheme {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function getResolvedTheme(): ResolvedTheme {
  return getStoredTheme() ?? getSystemTheme();
}

export function applyThemeMeta(stored: StoredTheme): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = stored ?? 'light dark';
  }
}

/**
 * Two-state toggle following modern-web-guidance:
 * Target is the opposite of the currently rendered scheme.
 * If target matches the current system preference, remove the stored override so the site returns to system default.
 * Never retroactively clears stored values when OS preference shifts.
 */
export function toggleColorScheme(): { stored: StoredTheme; resolved: ResolvedTheme } {
  const currentRendered = getResolvedTheme();
  const target: ResolvedTheme = currentRendered === 'dark' ? 'light' : 'dark';
  const system = getSystemTheme();

  let nextStored: StoredTheme;
  if (target === system) {
    nextStored = null;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage blocked; still apply for this session
    }
  } else {
    nextStored = target;
    try {
      localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // Storage blocked; still apply for this session
    }
  }

  applyThemeMeta(nextStored);
  return { stored: nextStored, resolved: target };
}

export function subscribeThemeChanges(callback: (resolved: ResolvedTheme, stored: StoredTheme) => void): () => void {
  const mql = window.matchMedia('(prefers-color-scheme: dark)');

  const handleMedia = () => {
    const stored = getStoredTheme();
    callback(stored ?? (mql.matches ? 'dark' : 'light'), stored);
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    const stored = getStoredTheme();
    applyThemeMeta(stored);
    callback(stored ?? getSystemTheme(), stored);
  };

  mql.addEventListener('change', handleMedia);
  window.addEventListener('storage', handleStorage);

  return () => {
    mql.removeEventListener('change', handleMedia);
    window.removeEventListener('storage', handleStorage);
  };
}
