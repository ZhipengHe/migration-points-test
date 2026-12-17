import {
  AGE_BANDS,
  BONUS_ITEMS,
  EDUCATION_BANDS,
  ENGLISH_BANDS,
  MAX_ELIGIBLE_AGE,
  MIN_ELIGIBLE_AGE,
  NEW_WORK_BANDS,
  NOMINATION_NEW_BANDS,
  NOMINATION_OLD_POINTS,
  OLD_AUSTRALIAN_WORK_BANDS,
  OLD_OVERSEAS_WORK_BANDS,
  OLD_WORK_COMBINED_CAP,
  PARTNER_BANDS,
  PASS_MARK,
  PEER_POOLS,
  SAMPLE_APPLICANTS,
  getConfirmedCeiling,
  getPeerCeiling,
  type ApplicantProfile,
  type EducationLevel,
  type EnglishLevel,
  type LegislationRef,
  type PartnerSituation,
  type PeerPoolId,
  type SkillLevel,
  type StateGroup,
  type VisaSubclass,
} from '../data/pointsTables';

export interface FactorScoreLine {
  id: string;
  label: string;
  detail: string;
  oldPoints: number;
  newPoints: number;
  pendingNewPoints: number;
  delta: number;
  oldRef: LegislationRef;
  newRef: LegislationRef;
  isPending?: boolean;
  isRemoved?: boolean;
}

export interface ScoreResult {
  age: number;
  eligible: boolean;
  ineligibilityReason: string | null;
  oldTotal: number;
  newTotal: number;
  delta: number;
  pendingNewPoints: number;
  newTotalWithPending: number;
  oldPassesMin: boolean;
  newPassesMin: boolean;
  oldCeiling: number;
  newCeiling: number;
  oldCeilingPct: number;
  newCeilingPct: number;
  lines: FactorScoreLine[];
}

export function computeAgeOnDate(dobIso: string, targetIso: string): number {
  const dobParts = dobIso.split('-').map(Number);
  const targetParts = targetIso.split('-').map(Number);
  if (
    dobParts.length !== 3 ||
    targetParts.length !== 3 ||
    dobParts.some(Number.isNaN) ||
    targetParts.some(Number.isNaN)
  ) {
    return 29;
  }
  const [by, bm, bd] = dobParts;
  const [ty, tm, td] = targetParts;
  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) {
    age -= 1;
  }
  return age;
}

export function dobForAgeOnDate(age: number, targetIso: string): string {
  const [ty, tm, td] = targetIso.split('-').map(Number);
  const year = ty - age;
  return `${String(year).padStart(4, '0')}-${String(tm).padStart(2, '0')}-${String(td).padStart(2, '0')}`;
}

export function scoreAge(age: number): {
  eligible: boolean;
  oldPoints: number;
  newPoints: number;
  label: string;
  oldRef: LegislationRef;
  newRef: LegislationRef;
} {
  if (age < MIN_ELIGIBLE_AGE) {
    return {
      eligible: false,
      oldPoints: 0,
      newPoints: 0,
      label: `Age ${age} (under 18, not eligible)`,
      oldRef: AGE_BANDS[0].oldRef,
      newRef: AGE_BANDS[0].newRef,
    };
  }
  if (age > MAX_ELIGIBLE_AGE) {
    return {
      eligible: false,
      oldPoints: 0,
      newPoints: 0,
      label: `Age ${age} (45 or older, not eligible)`,
      oldRef: AGE_BANDS[AGE_BANDS.length - 1].oldRef,
      newRef: AGE_BANDS[AGE_BANDS.length - 1].newRef,
    };
  }
  const band = AGE_BANDS.find((b) => age >= b.minAge && age <= b.maxAge)!;
  return {
    eligible: true,
    oldPoints: band.oldPoints,
    newPoints: band.newPoints,
    label: `Age ${age} (band ${band.label})`,
    oldRef: band.oldRef,
    newRef: band.newRef,
  };
}

function lookupOldWorkBand(months: number, bands: typeof OLD_AUSTRALIAN_WORK_BANDS) {
  const clamped = Math.max(0, Math.floor(months));
  return (
    bands.find((b) => clamped >= b.minMonths && (b.maxMonths === null || clamped <= b.maxMonths)) ??
    bands[0]
  );
}

export function scoreWork(
  australianMonths: number,
  overseasMonths: number,
  skillLevel: SkillLevel,
): {
  oldPoints: number;
  newPoints: number;
  detail: string;
  oldRef: LegislationRef;
  newRef: LegislationRef;
} {
  const ausBand = lookupOldWorkBand(australianMonths, OLD_AUSTRALIAN_WORK_BANDS);
  const osBand = lookupOldWorkBand(overseasMonths, OLD_OVERSEAS_WORK_BANDS);
  const oldPoints = Math.min(OLD_WORK_COMBINED_CAP, ausBand.points + osBand.points);

  const totalMonths = Math.max(0, Math.floor(australianMonths)) + Math.max(0, Math.floor(overseasMonths));
  const newBand = NEW_WORK_BANDS.find((b) => b.skillLevel === skillLevel) ?? NEW_WORK_BANDS[4];
  const newPoints = totalMonths >= newBand.minMonths ? newBand.points : 0;

  const oldRef = ausBand.points >= osBand.points ? ausBand.ref : osBand.ref;
  const newRef = newPoints > 0 ? newBand.ref : { item: null, url: newBand.ref.url, part: 'Part 6D.3' };

  let detail: string;
  if (totalMonths === 0) {
    detail = 'No skilled work claimed';
  } else {
    const base = `${Math.max(0, Math.floor(australianMonths))}m Aus + ${Math.max(0, Math.floor(overseasMonths))}m overseas, Skill Level ${skillLevel}`;
    if (skillLevel >= 3) {
      detail = `${base} (Skill Levels 3–5 earn 0 pts in 2027)`;
    } else if (totalMonths < 24) {
      detail = `${base} (needs 24m+ combined for 2027 points)`;
    } else {
      detail = base;
    }
  }

  return { oldPoints, newPoints, detail, oldRef, newRef };
}

export function evaluateProfile(profile: ApplicantProfile, ageOverride?: number): ScoreResult {
  const age = ageOverride ?? computeAgeOnDate(profile.dob, profile.invitationDate);
  const ageEval = scoreAge(age);

  const englishBand = ENGLISH_BANDS.find((b) => b.id === profile.english) ?? ENGLISH_BANDS[0];
  const workEval = scoreWork(profile.australianWorkMonths, profile.overseasWorkMonths, profile.skillLevel);
  const eduBand = EDUCATION_BANDS.find((b) => b.id === profile.education) ?? EDUCATION_BANDS[5];
  const partnerBand = PARTNER_BANDS.find((b) => b.id === profile.partner) ?? PARTNER_BANDS[0];

  const oldPartnerPoints = partnerBand.usesSkillsAssessmentRule
    ? profile.partnerHasSkillsAssessment
      ? partnerBand.oldPointsWithSkillsAssessment
      : partnerBand.oldPointsWithoutSkillsAssessment
    : partnerBand.oldPointsWithoutSkillsAssessment;

  const lines: FactorScoreLine[] = [];

  lines.push({
    id: 'age',
    label: 'Age',
    detail: ageEval.label,
    oldPoints: ageEval.oldPoints,
    newPoints: ageEval.newPoints,
    pendingNewPoints: 0,
    delta: ageEval.newPoints - ageEval.oldPoints,
    oldRef: ageEval.oldRef,
    newRef: ageEval.newRef,
  });

  lines.push({
    id: 'english',
    label: 'English',
    detail: englishBand.shortLabel,
    oldPoints: englishBand.oldPoints,
    newPoints: englishBand.newPoints,
    pendingNewPoints: 0,
    delta: englishBand.newPoints - englishBand.oldPoints,
    oldRef: englishBand.oldRef,
    newRef: englishBand.newRef,
  });

  lines.push({
    id: 'work',
    label: 'Skilled employment',
    detail: workEval.detail,
    oldPoints: workEval.oldPoints,
    newPoints: workEval.newPoints,
    pendingNewPoints: 0,
    delta: workEval.newPoints - workEval.oldPoints,
    oldRef: workEval.oldRef,
    newRef: workEval.newRef,
  });

  lines.push({
    id: 'education',
    label: 'Education',
    detail: eduBand.shortLabel,
    oldPoints: eduBand.oldPoints,
    newPoints: eduBand.newPoints,
    pendingNewPoints: 0,
    delta: eduBand.newPoints - eduBand.oldPoints,
    oldRef: eduBand.oldRef,
    newRef: eduBand.newRef,
  });

  // Priority skills (pending unpublished Minister's list, Part 6D.4)
  if (profile.prioritySkills) {
    const priorityMax = BONUS_ITEMS.priority_skills.newPoints;
    const pendingPriorityPoints = profile.allowPriorityStacking
      ? priorityMax
      : Math.max(0, priorityMax - eduBand.newPoints);
    lines.push({
      id: 'priority_skills',
      label: 'Priority skills',
      detail: profile.allowPriorityStacking
        ? 'Unpublished list (hypothetical stacking on)'
        : eduBand.newPoints >= priorityMax
          ? 'Unpublished list (no extra points above doctorate under Part 6D.4)'
          : `Unpublished list (+${pendingPriorityPoints} above ${eduBand.shortLabel.toLowerCase()} under Part 6D.4)`,
      oldPoints: 0,
      newPoints: 0,
      pendingNewPoints: pendingPriorityPoints,
      delta: 0,
      oldRef: BONUS_ITEMS.priority_skills.oldRef,
      newRef: BONUS_ITEMS.priority_skills.newRef,
      isPending: true,
    });
  }

  // Specialist STEM education (removed in new table)
  if (profile.specialistStem) {
    lines.push({
      id: 'specialist_education',
      label: 'Specialist STEM education',
      detail: 'Removed from 1 July 2027',
      oldPoints: BONUS_ITEMS.specialist_education.oldPoints,
      newPoints: 0,
      pendingNewPoints: 0,
      delta: -BONUS_ITEMS.specialist_education.oldPoints,
      oldRef: BONUS_ITEMS.specialist_education.oldRef,
      newRef: BONUS_ITEMS.specialist_education.newRef,
      isRemoved: true,
    });
  }

  // Professional Year (removed in new table)
  if (profile.professionalYear) {
    lines.push({
      id: 'professional_year',
      label: 'Professional Year',
      detail: 'Removed from 1 July 2027',
      oldPoints: BONUS_ITEMS.professional_year.oldPoints,
      newPoints: 0,
      pendingNewPoints: 0,
      delta: -BONUS_ITEMS.professional_year.oldPoints,
      oldRef: BONUS_ITEMS.professional_year.oldRef,
      newRef: BONUS_ITEMS.professional_year.newRef,
      isRemoved: true,
    });
  }

  // Australian study
  lines.push({
    id: 'australian_study',
    label: 'Australian study',
    detail: profile.australianStudy ? 'Requirement met' : 'Not claimed',
    oldPoints: profile.australianStudy ? BONUS_ITEMS.australian_study.oldPoints : 0,
    newPoints: profile.australianStudy ? BONUS_ITEMS.australian_study.newPoints : 0,
    pendingNewPoints: 0,
    delta: 0,
    oldRef: BONUS_ITEMS.australian_study.oldRef,
    newRef: BONUS_ITEMS.australian_study.newRef,
  });

  // Community language (NAATI)
  if (profile.communityLanguage) {
    lines.push({
      id: 'community_language',
      label: 'Community language (NAATI)',
      detail: 'Credentialled',
      oldPoints: BONUS_ITEMS.community_language.oldPoints,
      newPoints: BONUS_ITEMS.community_language.newPoints,
      pendingNewPoints: 0,
      delta: 0,
      oldRef: BONUS_ITEMS.community_language.oldRef,
      newRef: BONUS_ITEMS.community_language.newRef,
    });
  }

  // Regional study (all subclasses under old; 190 & 491 only under new)
  if (profile.regionalStudy) {
    const allowedNew = BONUS_ITEMS.regional_study.subclassesNew.includes(profile.subclass);
    const oldRegional = BONUS_ITEMS.regional_study.oldPoints;
    const newRegional = allowedNew ? BONUS_ITEMS.regional_study.newPoints : 0;
    lines.push({
      id: 'regional_study',
      label: 'Regional study',
      detail: allowedNew
        ? `Eligible on Subclass ${profile.subclass}`
        : 'Not eligible on Subclass 189 from 1 July 2027',
      oldPoints: oldRegional,
      newPoints: newRegional,
      pendingNewPoints: 0,
      delta: newRegional - oldRegional,
      oldRef: BONUS_ITEMS.regional_study.oldRef,
      newRef: BONUS_ITEMS.regional_study.newRef,
      isRemoved: !allowedNew,
    });
  }

  // Partner
  lines.push({
    id: 'partner',
    label: 'Partner / single',
    detail: partnerBand.shortLabel,
    oldPoints: oldPartnerPoints,
    newPoints: partnerBand.newPoints,
    pendingNewPoints: 0,
    delta: partnerBand.newPoints - oldPartnerPoints,
    oldRef: partnerBand.oldRef,
    newRef: partnerBand.newRef,
  });

  // State / Territory nomination (190 or 491)
  if (profile.subclass === '190' || profile.subclass === '491') {
    const oldNom = NOMINATION_OLD_POINTS[profile.subclass];
    const selectedNewBand = profile.stateGroup
      ? NOMINATION_NEW_BANDS.find(
          (b) => b.subclass === profile.subclass && b.group === profile.stateGroup,
        )
      : null;

    lines.push({
      id: 'nomination',
      label: profile.subclass === '190' ? 'State nomination (190)' : 'Regional nomination / sponsor (491)',
      detail: selectedNewBand
        ? `Group ${selectedNewBand.group} selected (state groups unpublished)`
        : 'State group pending (5 to 25 pts unpublished)',
      oldPoints: oldNom.points,
      newPoints: 0,
      pendingNewPoints: selectedNewBand ? selectedNewBand.newPoints : 0,
      delta: -oldNom.points,
      oldRef: oldNom.ref,
      newRef: selectedNewBand
        ? selectedNewBand.newRef
        : NOMINATION_NEW_BANDS.find((b) => b.subclass === profile.subclass)!.newRef,
      isPending: true,
    });
  }

  const oldTotal = lines.reduce((sum, l) => sum + l.oldPoints, 0);
  const newTotal = lines.reduce((sum, l) => sum + l.newPoints, 0);
  const pendingNewPoints = lines.reduce((sum, l) => sum + l.pendingNewPoints, 0);
  const { oldMax, newMax } = getConfirmedCeiling(profile.subclass);

  return {
    age,
    eligible: ageEval.eligible,
    ineligibilityReason: ageEval.eligible
      ? null
      : age > MAX_ELIGIBLE_AGE
        ? `Age ${age} at invitation is 45 or older. Applicants must be under 45 at invitation under both tables.`
        : `Age ${age} at invitation is under 18. Applicants must be at least 18 at invitation.`,
    oldTotal,
    newTotal,
    delta: newTotal - oldTotal,
    pendingNewPoints,
    newTotalWithPending: newTotal + pendingNewPoints,
    oldPassesMin: ageEval.eligible && oldTotal >= PASS_MARK,
    newPassesMin: ageEval.eligible && newTotal >= PASS_MARK,
    oldCeiling: oldMax,
    newCeiling: newMax,
    oldCeilingPct: Math.round((oldTotal / oldMax) * 100),
    newCeilingPct: Math.round((newTotal / newMax) * 100),
    lines,
  };
}

export type ScoreLeverCategory = 'profile' | 'qualification';

export interface ScoreLever {
  id: string;
  category: ScoreLeverCategory;
  label: string;
  detail: string;
  oldGain: number;
  newGain: number;
  newScoreAfter: number;
  refItem: string | null;
  refUrl: string;
  nextProfile: ApplicantProfile;
}

export function computeScoreLevers(profile: ApplicantProfile): ScoreLever[] {
  const base = evaluateProfile(profile);
  if (!base.eligible) return [];

  const candidates: Array<{
    id: string;
    category: ScoreLeverCategory;
    label: string;
    detail: string;
    mutated: ApplicantProfile;
    refItem: string | null;
    refUrl: string;
  }> = [];

  if (profile.english !== 'superior') {
    candidates.push({
      id: 'english-superior',
      category: 'profile',
      label: 'Reach Superior English',
      detail: 'IELTS 8+ in each component or equivalent',
      mutated: { ...profile, english: 'superior' },
      refItem: ENGLISH_BANDS[2].newRef.item,
      refUrl: ENGLISH_BANDS[2].newRef.url,
    });
  }
  if (profile.english === 'competent') {
    candidates.push({
      id: 'english-proficient',
      category: 'profile',
      label: 'Reach Proficient English',
      detail: 'IELTS 7+ in each component or equivalent',
      mutated: { ...profile, english: 'proficient' },
      refItem: ENGLISH_BANDS[1].newRef.item,
      refUrl: ENGLISH_BANDS[1].newRef.url,
    });
  }

  const totalWork = profile.australianWorkMonths + profile.overseasWorkMonths;
  if (totalWork < 24 && (profile.skillLevel === 1 || profile.skillLevel === 2)) {
    const needed = 24 - totalWork;
    const workBand = NEW_WORK_BANDS.find((b) => b.skillLevel === profile.skillLevel)!;
    candidates.push({
      id: 'work-24m',
      category: 'profile',
      label: `Reach 24 months Skill Level ${profile.skillLevel} work`,
      detail: `Adds ${needed} more month${needed === 1 ? '' : 's'} (Aus or overseas combined)`,
      mutated: { ...profile, australianWorkMonths: profile.australianWorkMonths + needed },
      refItem: workBand.ref.item,
      refUrl: workBand.ref.url,
    });
  } else if (profile.skillLevel >= 3) {
    candidates.push({
      id: 'work-sl2',
      category: 'qualification',
      label: 'Qualify in an ANZSCO Skill Level 2 occupation (24m+)',
      detail: 'Skill Levels 3 to 5 earn 0 work points from 1 July 2027',
      mutated: {
        ...profile,
        skillLevel: 2,
        australianWorkMonths: Math.max(profile.australianWorkMonths, 24 - profile.overseasWorkMonths),
      },
      refItem: NEW_WORK_BANDS[1].ref.item,
      refUrl: NEW_WORK_BANDS[1].ref.url,
    });
  }

  if (profile.education !== 'doctorate') {
    candidates.push({
      id: 'edu-phd',
      category: 'qualification',
      label: 'Complete a Doctorate (PhD)',
      detail: 'Replaces current education points in Part 6D.4',
      mutated: { ...profile, education: 'doctorate' },
      refItem: EDUCATION_BANDS[0].newRef.item,
      refUrl: EDUCATION_BANDS[0].newRef.url,
    });
  }
  if (
    profile.education === 'aus_diploma' ||
    profile.education === 'aus_trade' ||
    profile.education === 'assessed_qualification' ||
    profile.education === 'none'
  ) {
    candidates.push({
      id: 'edu-bachelor',
      category: 'qualification',
      label: 'Complete a bachelor or master\'s degree',
      detail: 'Raises Part 6D.4 education from 0/10 to 20 pts',
      mutated: { ...profile, education: 'bachelor_or_masters' },
      refItem: EDUCATION_BANDS[1].newRef.item,
      refUrl: EDUCATION_BANDS[1].newRef.url,
    });
  }

  if (!profile.australianStudy) {
    candidates.push({
      id: 'aus-study',
      category: 'qualification',
      label: 'Meet the Australian study requirement',
      detail: 'At least 2 academic years (92 weeks) CRICOS study in Australia',
      mutated: { ...profile, australianStudy: true },
      refItem: BONUS_ITEMS.australian_study.newRef.item,
      refUrl: BONUS_ITEMS.australian_study.newRef.url,
    });
  }

  if (!profile.communityLanguage) {
    candidates.push({
      id: 'naati',
      category: 'profile',
      label: 'Gain NAATI community language credential',
      detail: 'Stays at +5 points under both tables',
      mutated: { ...profile, communityLanguage: true },
      refItem: BONUS_ITEMS.community_language.newRef.item,
      refUrl: BONUS_ITEMS.community_language.newRef.url,
    });
  }

  if (!profile.regionalStudy && (profile.subclass === '190' || profile.subclass === '491')) {
    candidates.push({
      id: 'regional-study',
      category: 'qualification',
      label: `Regional study (Subclass ${profile.subclass})`,
      detail: 'Live and study in designated regional Australia',
      mutated: { ...profile, regionalStudy: true },
      refItem: BONUS_ITEMS.regional_study.newRef.item,
      refUrl: BONUS_ITEMS.regional_study.newRef.url,
    });
  }

  // Partner upgrades (only if partnered and below max 20)
  const partnerUpgrades: Array<{
    from: PartnerSituation[];
    to: PartnerSituation;
    label: string;
    detail: string;
  }> = [
    {
      from: ['competent_only', 'proficient_only'],
      to: 'superior_only',
      label: 'Partner reaches Superior English',
      detail: 'No skills assessment required from 1 July 2027',
    },
    {
      from: ['bachelor_only', 'bachelor_proficient'],
      to: 'bachelor_superior',
      label: 'Partner (bachelor) reaches Superior English',
      detail: 'Raises partner points to 15 under 6D86',
    },
    {
      from: ['doctorate_only', 'doctorate_proficient'],
      to: 'doctorate_superior',
      label: 'Partner (PhD) reaches Superior English',
      detail: 'Matches single-applicant maximum of 20 under 6D83',
    },
  ];

  for (const up of partnerUpgrades) {
    if (up.from.includes(profile.partner)) {
      const targetBand = PARTNER_BANDS.find((b) => b.id === up.to)!;
      candidates.push({
        id: `partner-${up.to}`,
        category: 'profile',
        label: up.label,
        detail: up.detail,
        mutated: { ...profile, partner: up.to },
        refItem: targetBand.newRef.item,
        refUrl: targetBand.newRef.url,
      });
    }
  }

  return candidates
    .map((c) => {
      const after = evaluateProfile(c.mutated);
      return {
        id: c.id,
        category: c.category,
        label: c.label,
        detail: c.detail,
        oldGain: after.oldTotal - base.oldTotal,
        newGain: after.newTotal - base.newTotal,
        newScoreAfter: after.newTotal,
        refItem: c.refItem,
        refUrl: c.refUrl,
        nextProfile: c.mutated,
      };
    })
    .filter((l) => l.newGain > 0)
    .sort((a, b) => b.newGain - a.newGain || b.oldGain - a.oldGain);
}

export interface EvaluatedSampleApplicant {
  id: number;
  name: string;
  summary: string;
  age: number;
  oldTotal: number;
  newTotal: number;
  delta: number;
  oldCeilingPct: number;
  newCeilingPct: number;
  lines: FactorScoreLine[];
  profile: Omit<ApplicantProfile, 'dob' | 'invitationDate'>;
}

export function evaluateSampleApplicants(): EvaluatedSampleApplicant[] {
  return SAMPLE_APPLICANTS.map((sample) => {
    const fullProfile: ApplicantProfile = {
      ...sample.profile,
      dob: dobForAgeOnDate(sample.age, '2027-07-01'),
      invitationDate: '2027-07-01',
    };
    const res = evaluateProfile(fullProfile, sample.age);
    return {
      id: sample.id,
      name: sample.name,
      summary: sample.summary,
      age: sample.age,
      oldTotal: res.oldTotal,
      newTotal: res.newTotal,
      delta: res.delta,
      oldCeilingPct: res.oldCeilingPct,
      newCeilingPct: res.newCeilingPct,
      lines: res.lines,
      profile: sample.profile,
    };
  });
}

export interface EvaluatedPeerApplicant {
  id: string;
  name: string;
  shortLabel: string;
  compactLabel: string;
  summary: string;
  age: number;
  oldTotal: number;
  newTotal: number;
  delta: number;
  oldCeilingPct: number;
  newCeilingPct: number;
  lines: FactorScoreLine[];
  profile: Omit<ApplicantProfile, 'dob' | 'invitationDate'>;
}

export function evaluatePeerPool(
  poolId: PeerPoolId,
  options?: { simulatePrioritySkills?: boolean },
): EvaluatedPeerApplicant[] {
  const pool = PEER_POOLS.find((p) => p.id === poolId) ?? PEER_POOLS[0];
  const ceiling = getPeerCeiling('189', pool.id);
  const simulatePriority = Boolean(options?.simulatePrioritySkills);

  return pool.applicants.map((applicant) => {
    const fullProfile: ApplicantProfile = {
      ...applicant.profile,
      prioritySkills: simulatePriority ? true : applicant.profile.prioritySkills,
      allowPriorityStacking: false,
      dob: dobForAgeOnDate(applicant.age, '2027-07-01'),
      invitationDate: '2027-07-01',
    };
    const res = evaluateProfile(fullProfile, applicant.age);
    const effectiveNewTotal = simulatePriority ? res.newTotalWithPending : res.newTotal;
    const effectiveNewCeiling = simulatePriority ? Math.max(ceiling.newMax, 180) : ceiling.newMax;

    // When simulating Priority Skills (6D41 = 50 pts in Part 6D.4), reflect the non-stacking replacement on lines
    const adjustedLines = simulatePriority
      ? res.lines.map((line) => {
          if (line.id === 'priority_skills' && line.pendingNewPoints > 0) {
            return {
              ...line,
              label: 'Priority 6D41',
              newPoints: line.pendingNewPoints,
              delta: line.pendingNewPoints,
            };
          }
          return line;
        })
      : res.lines;

    return {
      id: applicant.id,
      name: applicant.name,
      shortLabel: applicant.shortLabel,
      compactLabel: applicant.compactLabel,
      summary: applicant.summary,
      age: applicant.age,
      oldTotal: res.oldTotal,
      newTotal: effectiveNewTotal,
      delta: effectiveNewTotal - res.oldTotal,
      oldCeilingPct: Math.round((res.oldTotal / ceiling.oldMax) * 100),
      newCeilingPct: Math.round((effectiveNewTotal / effectiveNewCeiling) * 100),
      lines: adjustedLines,
      profile: applicant.profile,
    };
  });
}

export function computeCohortRank(score: number, mode: 'old' | 'new'): { rank: number; total: number } {
  const samples = evaluateSampleApplicants();
  const higher = samples.filter((s) => (mode === 'old' ? s.oldTotal : s.newTotal) > score).length;
  return { rank: higher + 1, total: samples.length + 1 };
}

export interface HeatmapHeldFactors {
  subclass: VisaSubclass;
  english: EnglishLevel;
  partner: PartnerSituation;
  partnerHasSkillsAssessment: boolean;
  australianStudy: boolean;
  australianWorkMonths: number;
  skillLevel: SkillLevel;
}

export interface HeatmapCell {
  ageBandId: string;
  ageLabel: string;
  representativeAge: number;
  education: EducationLevel;
  educationLabel: string;
  oldTotal: number;
  newTotal: number;
  delta: number;
}

export const HEATMAP_EDUCATION_COLUMNS: EducationLevel[] = [
  'doctorate',
  'bachelor_or_masters',
  'aus_diploma',
  'none',
];

export function computeAgeQualHeatmap(held: HeatmapHeldFactors): HeatmapCell[] {
  const cells: HeatmapCell[] = [];
  for (const ageBand of AGE_BANDS) {
    for (const edu of HEATMAP_EDUCATION_COLUMNS) {
      const eduBand = EDUCATION_BANDS.find((b) => b.id === edu)!;
      const profile: ApplicantProfile = {
        subclass: held.subclass,
        dob: dobForAgeOnDate(ageBand.minAge, '2027-07-01'),
        invitationDate: '2027-07-01',
        english: held.english,
        education: edu,
        specialistStem: false,
        professionalYear: false,
        australianWorkMonths: held.australianWorkMonths,
        overseasWorkMonths: 0,
        skillLevel: held.skillLevel,
        australianStudy: held.australianStudy,
        communityLanguage: false,
        regionalStudy: false,
        partner: held.partner,
        partnerHasSkillsAssessment: held.partnerHasSkillsAssessment,
        prioritySkills: false,
        allowPriorityStacking: false,
        stateGroup: null as StateGroup | null,
      };
      const res = evaluateProfile(profile, ageBand.minAge);
      cells.push({
        ageBandId: ageBand.id,
        ageLabel: ageBand.label,
        representativeAge: ageBand.minAge,
        education: edu,
        educationLabel: eduBand.shortLabel,
        oldTotal: res.oldTotal,
        newTotal: res.newTotal,
        delta: res.delta,
      });
    }
  }
  return cells;
}

export interface AgeCurvePoint {
  age: number;
  oldPoints: number;
  newPoints: number;
  delta: number;
}

export function getAgeCurveSeries(): AgeCurvePoint[] {
  const pts: AgeCurvePoint[] = [];
  for (let age = MIN_ELIGIBLE_AGE; age <= MAX_ELIGIBLE_AGE; age += 1) {
    const s = scoreAge(age);
    pts.push({
      age,
      oldPoints: s.oldPoints,
      newPoints: s.newPoints,
      delta: s.newPoints - s.oldPoints,
    });
  }
  return pts;
}
