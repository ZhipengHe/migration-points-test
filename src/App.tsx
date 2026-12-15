import { useEffect, useMemo, useState } from 'react';
import { CalculatorForm } from './components/CalculatorForm';
import { Header, type ActiveView } from './components/Header';
import { MobileScoreBar } from './components/MobileScoreBar';
import { ReferenceTable } from './components/ReferenceTable';
import { ReformStory } from './components/ReformStory';
import { ScoreWorkspace } from './components/ScoreWorkspace';
import { SourcesSection } from './components/SourcesSection';
import { PRESET_PROFILES, type ApplicantProfile } from './data/pointsTables';
import { computeScoreLevers, dobForAgeOnDate, evaluateProfile } from './lib/scoring';
import {
  decodeShareHash,
  hasLegacyProfileParams,
  loadStoredProfile,
  readProfileFromUrl,
  saveStoredProfile,
} from './lib/urlState';
import styles from './App.module.css';

function initialActiveView(): ActiveView {
  if (typeof window === 'undefined') return 'calculator';
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === 'impact' || hash === 'rules') return hash;
  const t = new URLSearchParams(window.location.search).get('tab');
  return t === 'impact' || t === 'rules' ? t : 'calculator';
}

function initialProfile(): ApplicantProfile {
  if (typeof window === 'undefined') return loadStoredProfile();
  if (hasLegacyProfileParams(window.location.hash)) {
    return readProfileFromUrl(window.location.hash);
  }
  if (hasLegacyProfileParams(window.location.search)) {
    return readProfileFromUrl(window.location.search);
  }
  return loadStoredProfile();
}

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>(initialActiveView);
  const [profile, setProfile] = useState<ApplicantProfile>(initialProfile);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  useEffect(() => {
    saveStoredProfile(profile);
  }, [profile]);

  useEffect(() => {
    let cancelled = false;
    const applyHash = async () => {
      const hash = window.location.hash;
      const decoded = await decodeShareHash(hash);
      if (cancelled) return;
      if (decoded) {
        setActivePresetId(null);
        setProfile(decoded);
        setActiveView('calculator');
      } else if (hash === '#impact' || hash === '#rules') {
        setActiveView(hash.slice(1) as ActiveView);
      }
    };
    void applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => {
      cancelled = true;
      window.removeEventListener('hashchange', applyHash);
    };
  }, []);

  const result = useMemo(() => evaluateProfile(profile), [profile]);
  const levers = useMemo(() => computeScoreLevers(profile), [profile]);

  const handleProfileChange = (next: ApplicantProfile) => {
    setActivePresetId(null);
    setProfile(next);
  };

  const loadPreset = (presetId: string) => {
    const preset = PRESET_PROFILES.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(presetId);
    setProfile({
      ...preset.profile,
      dob: dobForAgeOnDate(preset.age, profile.invitationDate),
      invitationDate: profile.invitationDate,
    });
  };

  const handleSwitchView = (view: ActiveView) => {
    setActiveView(view);
    const nextUrl =
      view === 'calculator' ? window.location.pathname : `${window.location.pathname}#${view}`;
    window.history.replaceState(null, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={styles.shell}>
      <Header activeView={activeView} onChangeView={handleSwitchView} />
      {activeView === 'calculator' && <MobileScoreBar result={result} />}

      <main className={styles.main}>
        {activeView === 'calculator' && (
          <>
            <div className={`${styles.topStrip} screenOnly`}>
              <div className={styles.titleRow}>
                <h1 className={styles.h1}>Australia&apos;s Skilled Migration Points Reform</h1>
                <span className={styles.datePill}>1&nbsp;July&nbsp;2027</span>
              </div>

              <div className={`${styles.quickRow} noPrint`} aria-label="Representative applicant presets">
                <span className={styles.quickLabel}>Presets</span>
                {PRESET_PROFILES.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`${styles.quickBtn} ${activePresetId === preset.id ? styles.quickBtnActive : ''}`}
                    onClick={() => loadPreset(preset.id)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.calculatorGrid}>
              <div className={styles.formCol}>
                <div className={styles.stickyForm}>
                  <CalculatorForm profile={profile} onChange={handleProfileChange} />
                </div>
              </div>
              <div className={styles.outputCol}>
                <ScoreWorkspace
                  profile={profile}
                  result={result}
                  levers={levers}
                  onChangeProfile={handleProfileChange}
                />
              </div>
            </div>
          </>
        )}

        {activeView === 'impact' && (
          <ReformStory
            profile={profile}
            result={result}
            onLoadAndJumpToCalculator={(next) => {
              handleProfileChange(next);
              handleSwitchView('calculator');
            }}
          />
        )}

        {activeView === 'rules' && <ReferenceTable subclass={profile.subclass} />}
      </main>

      <div className={activeView === 'calculator' ? 'screenOnly' : undefined}>
        <SourcesSection detailed={activeView === 'rules'} />
      </div>
    </div>
  );
}
