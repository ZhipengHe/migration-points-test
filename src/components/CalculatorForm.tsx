import { useId, useState } from 'react';
import {
  DEFAULT_PROFILE,
  EDUCATION_BANDS,
  ENGLISH_BANDS,
  PARTNER_BANDS,
  type ApplicantProfile,
  type EducationLevel,
  type PartnerSituation,
  type SkillLevel,
  type StateGroup,
  type VisaSubclass,
} from '../data/pointsTables';
import { computeAgeOnDate, dobForAgeOnDate } from '../lib/scoring';
import styles from './CalculatorForm.module.css';

interface CalculatorFormProps {
  profile: ApplicantProfile;
  onChange: (next: ApplicantProfile) => void;
}

const SUBCLASSES: Array<{ id: VisaSubclass; title: string; sub: string }> = [
  { id: '189', title: '189', sub: 'Independent' },
  { id: '190', title: '190', sub: 'State Nominated' },
  { id: '491', title: '491', sub: 'Regional' },
];

const ENGLISH_COPY: Record<string, { title: string; sub: string }> = {
  competent: { title: 'Competent', sub: 'IELTS 6+' },
  proficient: { title: 'Proficient', sub: 'IELTS 7+' },
  superior: { title: 'Superior', sub: 'IELTS 8+' },
};

export function CalculatorForm({ profile, onChange }: CalculatorFormProps) {
  const uid = useId();
  const [showExactDates, setShowExactDates] = useState(false);

  const ageAtInvitation = computeAgeOnDate(profile.dob, profile.invitationDate);
  const clampedSliderAge = Math.max(18, Math.min(45, ageAtInvitation));
  const selectedPartnerBand = PARTNER_BANDS.find((b) => b.id === profile.partner);
  const showSkillsAssessment = Boolean(selectedPartnerBand?.usesSkillsAssessmentRule);
  const showStateGroup = profile.subclass === '190' || profile.subclass === '491';
  const canClaimSpecialistStem =
    profile.education === 'doctorate' || profile.education === 'bachelor_or_masters';
  const showPriorityStackToggle = profile.prioritySkills && profile.education !== 'none';

  const activeExtrasCount =
    Number(profile.australianStudy) +
    Number(profile.communityLanguage) +
    Number(profile.regionalStudy) +
    Number(profile.specialistStem) +
    Number(profile.professionalYear) +
    Number(profile.prioritySkills);

  const patch = (partial: Partial<ApplicantProfile>) => {
    const next = { ...profile, ...partial };

    if (next.subclass === '189') {
      next.stateGroup = null;
    }

    // Clamp combined skilled work inside the 10-year (120-month) statutory window
    if (partial.australianWorkMonths !== undefined) {
      next.australianWorkMonths = Math.max(0, Math.min(120, Math.floor(next.australianWorkMonths)));
      if (next.australianWorkMonths + next.overseasWorkMonths > 120) {
        next.overseasWorkMonths = 120 - next.australianWorkMonths;
      }
    } else if (partial.overseasWorkMonths !== undefined) {
      next.overseasWorkMonths = Math.max(0, Math.min(120, Math.floor(next.overseasWorkMonths)));
      if (next.australianWorkMonths + next.overseasWorkMonths > 120) {
        next.australianWorkMonths = 120 - next.overseasWorkMonths;
      }
    }

    // Legal dependencies: Regional study (6D71) and Specialist STEM (6D7A1) require Australian study
    if (partial.regionalStudy === true) {
      next.australianStudy = true;
    }
    if (partial.specialistStem === true) {
      next.australianStudy = true;
    }
    if (partial.australianStudy === false) {
      next.regionalStudy = false;
      next.specialistStem = false;
    }

    // Legal dependency: Specialist STEM requires an Australian research master's or doctorate
    if (next.education !== 'doctorate' && next.education !== 'bachelor_or_masters') {
      next.specialistStem = false;
    }

    if (!next.prioritySkills || next.education === 'none') {
      next.allowPriorityStacking = false;
    }
    onChange(next);
  };

  const setAgeQuick = (nextAge: number) => {
    const clamped = Math.max(18, Math.min(48, nextAge));
    patch({ dob: dobForAgeOnDate(clamped, profile.invitationDate) });
  };

  return (
    <form className={`${styles.form} noPrint`} onSubmit={(e) => e.preventDefault()} aria-label="Applicant profile">
      <div className={styles.formHeader}>
        <h2 className={styles.formTitle}>Your details</h2>
        <button
          type="button"
          className={styles.resetBtn}
          onClick={() => onChange({ ...DEFAULT_PROFILE })}
        >
          Reset
        </button>
      </div>

      {/* Visa subclass */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Visa subclass</legend>
        <div className={styles.segmented} role="radiogroup">
          {SUBCLASSES.map((sc) => (
            <label
              key={sc.id}
              className={`${styles.segOption} ${profile.subclass === sc.id ? styles.segActive : ''}`}
            >
              <input
                type="radio"
                name={`${uid}-subclass`}
                value={sc.id}
                checked={profile.subclass === sc.id}
                onChange={() => patch({ subclass: sc.id })}
                className="srOnly"
              />
              <span className={styles.segTitle}>{sc.title}</span>
              <span className={styles.segSub}>{sc.sub}</span>
            </label>
          ))}
        </div>

        {showStateGroup && (
          <div className={styles.inlineSubField}>
            <label htmlFor={`${uid}-stategroup`} className={styles.label}>
              {profile.subclass === '491' ? 'State or sponsor group' : 'State or Territory group'}{' '}
              <span className="pendingBadge">pending</span>
            </label>
            <select
              id={`${uid}-stategroup`}
              value={profile.stateGroup === null ? '' : String(profile.stateGroup)}
              onChange={(e) =>
                patch({
                  stateGroup: e.target.value === '' ? null : (Number(e.target.value) as StateGroup),
                })
              }
              className={styles.select}
            >
              <option value="">Not set (list unpublished)</option>
              <option value="1">Group 1 (+5 pts)</option>
              <option value="2">Group 2 (+10 pts)</option>
              <option value="3">Group 3 (+15 pts)</option>
              <option value="4">Group 4 (+20 pts)</option>
              <option value="5">Group 5 (+25 pts)</option>
            </select>
          </div>
        )}
      </fieldset>

      {/* Age */}
      <fieldset className={styles.fieldset}>
        <div className={styles.rowBetween}>
          <legend className={styles.legend}>Age at invitation</legend>
          <button
            type="button"
            className={styles.linkToggle}
            onClick={() => setShowExactDates((v) => !v)}
            aria-expanded={showExactDates}
          >
            {showExactDates ? 'Hide dates' : 'Exact DOB'}
          </button>
        </div>

        <div className={styles.ageControlRow}>
          <div className={styles.ageStepper}>
            <button
              type="button"
              className={styles.stepBtn}
              onClick={() => setAgeQuick(ageAtInvitation - 1)}
              aria-label="Decrease age by 1 year"
            >
              -
            </button>
            <span className={`${styles.ageReadout} tabular`}>{ageAtInvitation}</span>
            <button
              type="button"
              className={styles.stepBtn}
              onClick={() => setAgeQuick(ageAtInvitation + 1)}
              aria-label="Increase age by 1 year"
            >
              +
            </button>
          </div>
          <input
            type="range"
            min={18}
            max={45}
            step={1}
            value={clampedSliderAge}
            aria-label="Age at invitation"
            onChange={(e) => setAgeQuick(Number(e.target.value))}
            className={styles.ageSlider}
          />
        </div>

        {showExactDates && (
          <div className={styles.twoCol}>
            <div className={styles.field}>
              <label htmlFor={`${uid}-dob`} className={styles.label}>
                Date of birth
              </label>
              <input
                id={`${uid}-dob`}
                type="date"
                value={profile.dob}
                onChange={(e) => e.target.value && patch({ dob: e.target.value })}
                className={styles.input}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor={`${uid}-inv`} className={styles.label}>
                Invitation date
              </label>
              <input
                id={`${uid}-inv`}
                type="date"
                value={profile.invitationDate}
                onChange={(e) => e.target.value && patch({ invitationDate: e.target.value })}
                className={styles.input}
              />
            </div>
          </div>
        )}
      </fieldset>

      {/* English */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>English</legend>
        <div className={styles.segmented} role="radiogroup">
          {ENGLISH_BANDS.map((band) => {
            const copy = ENGLISH_COPY[band.id];
            return (
              <label
                key={band.id}
                className={`${styles.segOption} ${profile.english === band.id ? styles.segActive : ''}`}
              >
                <input
                  type="radio"
                  name={`${uid}-english`}
                  value={band.id}
                  checked={profile.english === band.id}
                  onChange={() => patch({ english: band.id })}
                  className="srOnly"
                />
                <span className={styles.segTitle}>{copy.title}</span>
                <span className={styles.segSub}>{copy.sub}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Highest qualification: clean single-line buttons with zero secondary points noise */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Highest qualification</legend>
        <div className={styles.tileGrid} role="radiogroup">
          {EDUCATION_BANDS.map((band) => {
            const active = profile.education === band.id;
            return (
              <label
                key={band.id}
                title={band.label}
                className={`${styles.tileOption} ${active ? styles.tileActive : ''}`}
              >
                <input
                  type="radio"
                  name={`${uid}-edu`}
                  value={band.id}
                  checked={active}
                  onChange={() => patch({ education: band.id as EducationLevel })}
                  className="srOnly"
                />
                <span className={styles.tileTitle}>{band.shortLabel}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Skilled work */}
      <fieldset className={styles.group}>
        <legend className={styles.groupLegend}>Skilled work (last 10 yrs, max 120m combined)</legend>
        <div className={styles.twoCol}>
          <div className={styles.field}>
            <label htmlFor={`${uid}-auswork`} className={styles.label}>
              Australian (months)
            </label>
            <input
              id={`${uid}-auswork`}
              type="number"
              min={0}
              max={120}
              step={1}
              value={profile.australianWorkMonths}
              onChange={(e) =>
                patch({ australianWorkMonths: Math.max(0, Math.min(120, Number(e.target.value) || 0)) })
              }
              className={`${styles.input} tabular`}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor={`${uid}-oswork`} className={styles.label}>
              Overseas (months)
            </label>
            <input
              id={`${uid}-oswork`}
              type="number"
              min={0}
              max={120}
              step={1}
              value={profile.overseasWorkMonths}
              onChange={(e) =>
                patch({ overseasWorkMonths: Math.max(0, Math.min(120, Number(e.target.value) || 0)) })
              }
              className={`${styles.input} tabular`}
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor={`${uid}-skill`} className={styles.label}>
            ANZSCO skill level
          </label>
          <select
            id={`${uid}-skill`}
            value={profile.skillLevel}
            onChange={(e) => patch({ skillLevel: Number(e.target.value) as SkillLevel })}
            className={styles.select}
          >
            <option value={1}>Level 1: Professional (degree)</option>
            <option value={2}>Level 2: Associate / diploma</option>
            <option value={3}>Level 3: Trade / technician</option>
            <option value={4}>Level 4: Clerical / service</option>
            <option value={5}>Level 5: Elementary</option>
          </select>
        </div>
      </fieldset>

      {/* Partner */}
      <div className={styles.field}>
        <label htmlFor={`${uid}-partner`} className={styles.legend}>
          Partner
        </label>
        <select
          id={`${uid}-partner`}
          value={profile.partner}
          onChange={(e) => patch({ partner: e.target.value as PartnerSituation })}
          className={styles.select}
        >
          {PARTNER_BANDS.map((band) => (
            <option key={band.id} value={band.id}>
              {band.shortLabel}
            </option>
          ))}
        </select>
        {showSkillsAssessment && (
          <label className={styles.checkLine}>
            <input
              type="checkbox"
              checked={profile.partnerHasSkillsAssessment}
              onChange={(e) => patch({ partnerHasSkillsAssessment: e.target.checked })}
            />
            <span>Partner has skills assessment (current law)</span>
          </label>
        )}
      </div>

      {/* Expandable drawer for bonuses and unpublished rules */}
      <details className={styles.drawer}>
        <summary className={styles.drawerSummary}>
          <span>Study, bonuses &amp; pending rules</span>
          <span className={styles.countPill}>{activeExtrasCount} active</span>
        </summary>

        <div className={styles.drawerBody}>
          <label className={styles.checkLine}>
            <input
              type="checkbox"
              checked={profile.australianStudy}
              onChange={(e) => patch({ australianStudy: e.target.checked })}
            />
            <span>Australian study (2+ years)</span>
          </label>

          <label className={styles.checkLine}>
            <input
              type="checkbox"
              checked={profile.communityLanguage}
              onChange={(e) => patch({ communityLanguage: e.target.checked })}
            />
            <span>Community language (NAATI)</span>
          </label>

          <label className={styles.checkLine}>
            <input
              type="checkbox"
              checked={profile.regionalStudy}
              onChange={(e) => patch({ regionalStudy: e.target.checked })}
            />
            <span>Regional study</span>
          </label>

          <div className={styles.drawerDivider} />

          <label
            className={`${styles.checkLine} ${!canClaimSpecialistStem ? styles.checkDisabled : ''}`}
            title={
              canClaimSpecialistStem
                ? 'Australian STEM/ICT master\'s by research or doctorate (2+ academic years)'
                : 'Requires a Bachelor/Master\'s or Doctorate qualification'
            }
          >
            <input
              type="checkbox"
              checked={profile.specialistStem}
              disabled={!canClaimSpecialistStem}
              onChange={(e) => patch({ specialistStem: e.target.checked })}
            />
            <span>Specialist STEM research degree</span>
          </label>

          <label className={styles.checkLine}>
            <input
              type="checkbox"
              checked={profile.professionalYear}
              onChange={(e) => patch({ professionalYear: e.target.checked })}
            />
            <span>Professional Year in Australia</span>
          </label>

          <div className={styles.drawerDivider} />

          <label className={styles.switchRow}>
            <input
              type="checkbox"
              {...({ switch: '' } as Record<string, string>)}
              checked={profile.prioritySkills}
              onChange={(e) => patch({ prioritySkills: e.target.checked })}
            />
            <span>
              Priority skills occupation <span className="pendingBadge">pending</span>
            </span>
          </label>

          {showPriorityStackToggle && (
            <label className={styles.switchRow}>
              <input
                type="checkbox"
                {...({ switch: '' } as Record<string, string>)}
                checked={profile.allowPriorityStacking}
                onChange={(e) => patch({ allowPriorityStacking: e.target.checked })}
              />
              <span>Stack with education points (hypothetical)</span>
            </label>
          )}
        </div>
      </details>
    </form>
  );
}
