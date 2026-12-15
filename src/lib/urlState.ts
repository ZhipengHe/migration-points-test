import {
  DEFAULT_PROFILE,
  EDUCATION_BANDS,
  ENGLISH_BANDS,
  PARTNER_BANDS,
  type ApplicantProfile,
  type EducationLevel,
  type EnglishLevel,
  type PartnerSituation,
  type SkillLevel,
  type StateGroup,
  type VisaSubclass,
} from '../data/pointsTables';

const VALID_SUBCLASSES: VisaSubclass[] = ['189', '190', '491'];
const VALID_ENGLISH = new Set<EnglishLevel>(ENGLISH_BANDS.map((b) => b.id));
const VALID_EDUCATION = new Set<EducationLevel>(EDUCATION_BANDS.map((b) => b.id));
const VALID_PARTNER = new Set<PartnerSituation>(PARTNER_BANDS.map((b) => b.id));

function isIsoDate(val: string | null): val is string {
  return Boolean(val && /^\d{4}-\d{2}-\d{2}$/.test(val));
}

function clampInt(val: string | null, fallback: number, min: number, max: number): number {
  if (!val) return fallback;
  const n = Number.parseInt(val, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function readProfileFromUrl(search: string): ApplicantProfile {
  const params = new URLSearchParams(search);
  const p: ApplicantProfile = { ...DEFAULT_PROFILE };

  const sc = params.get('v') as VisaSubclass | null;
  if (sc && VALID_SUBCLASSES.includes(sc)) p.subclass = sc;

  const dob = params.get('dob');
  if (isIsoDate(dob)) p.dob = dob;

  const inv = params.get('inv');
  if (isIsoDate(inv)) p.invitationDate = inv;

  const eng = params.get('en') as EnglishLevel | null;
  if (eng && VALID_ENGLISH.has(eng)) p.english = eng;

  const edu = params.get('ed') as EducationLevel | null;
  if (edu && VALID_EDUCATION.has(edu)) p.education = edu;

  if (params.has('st')) p.specialistStem = params.get('st') === '1';
  if (params.has('py')) p.professionalYear = params.get('py') === '1';

  p.australianWorkMonths = clampInt(params.get('aw'), p.australianWorkMonths, 0, 120);
  p.overseasWorkMonths = clampInt(params.get('ow'), p.overseasWorkMonths, 0, 120);

  const sl = clampInt(params.get('sl'), p.skillLevel, 1, 5) as SkillLevel;
  p.skillLevel = sl;

  if (params.has('as')) p.australianStudy = params.get('as') === '1';
  if (params.has('cl')) p.communityLanguage = params.get('cl') === '1';
  if (params.has('rs')) p.regionalStudy = params.get('rs') === '1';

  const pt = params.get('pt') as PartnerSituation | null;
  if (pt && VALID_PARTNER.has(pt)) p.partner = pt;
  if (params.has('psa')) p.partnerHasSkillsAssessment = params.get('psa') === '1';

  if (params.has('pr')) p.prioritySkills = params.get('pr') === '1';
  if (params.has('stk')) p.allowPriorityStacking = params.get('stk') === '1';

  const sg = params.get('sg');
  if (sg && ['1', '2', '3', '4', '5'].includes(sg) && (p.subclass === '190' || p.subclass === '491')) {
    p.stateGroup = Number(sg) as StateGroup;
  } else {
    p.stateGroup = null;
  }

  return p;
}

export function buildShareUrl(profile: ApplicantProfile, originAndPath?: string): string {
  const params = new URLSearchParams();
  params.set('v', profile.subclass);
  params.set('dob', profile.dob);
  if (profile.invitationDate !== DEFAULT_PROFILE.invitationDate) {
    params.set('inv', profile.invitationDate);
  }
  params.set('en', profile.english);
  params.set('ed', profile.education);
  params.set('aw', String(profile.australianWorkMonths));
  if (profile.overseasWorkMonths > 0) params.set('ow', String(profile.overseasWorkMonths));
  params.set('sl', String(profile.skillLevel));
  params.set('as', profile.australianStudy ? '1' : '0');
  if (profile.communityLanguage) params.set('cl', '1');
  if (profile.regionalStudy) params.set('rs', '1');
  if (profile.specialistStem) params.set('st', '1');
  if (profile.professionalYear) params.set('py', '1');
  params.set('pt', profile.partner);
  if (profile.partnerHasSkillsAssessment) params.set('psa', '1');
  if (profile.prioritySkills) params.set('pr', '1');
  if (profile.allowPriorityStacking) params.set('stk', '1');
  if (profile.stateGroup && (profile.subclass === '190' || profile.subclass === '491')) {
    params.set('sg', String(profile.stateGroup));
  }

  const base =
    originAndPath ??
    (typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '/');
  return `${base}?${params.toString()}`;
}

export function writeProfileToUrl(profile: ApplicantProfile, tab: 'calculator' | 'impact' | 'rules'): void {
  const params = new URLSearchParams();

  if (tab !== 'calculator') params.set('tab', tab);
  if (profile.subclass !== DEFAULT_PROFILE.subclass) params.set('v', profile.subclass);
  if (profile.dob !== DEFAULT_PROFILE.dob) params.set('dob', profile.dob);
  if (profile.invitationDate !== DEFAULT_PROFILE.invitationDate) params.set('inv', profile.invitationDate);
  if (profile.english !== DEFAULT_PROFILE.english) params.set('en', profile.english);
  if (profile.education !== DEFAULT_PROFILE.education) params.set('ed', profile.education);
  if (profile.specialistStem !== DEFAULT_PROFILE.specialistStem) params.set('st', profile.specialistStem ? '1' : '0');
  if (profile.professionalYear !== DEFAULT_PROFILE.professionalYear)
    params.set('py', profile.professionalYear ? '1' : '0');
  if (profile.australianWorkMonths !== DEFAULT_PROFILE.australianWorkMonths)
    params.set('aw', String(profile.australianWorkMonths));
  if (profile.overseasWorkMonths !== DEFAULT_PROFILE.overseasWorkMonths)
    params.set('ow', String(profile.overseasWorkMonths));
  if (profile.skillLevel !== DEFAULT_PROFILE.skillLevel) params.set('sl', String(profile.skillLevel));
  if (profile.australianStudy !== DEFAULT_PROFILE.australianStudy)
    params.set('as', profile.australianStudy ? '1' : '0');
  if (profile.communityLanguage !== DEFAULT_PROFILE.communityLanguage)
    params.set('cl', profile.communityLanguage ? '1' : '0');
  if (profile.regionalStudy !== DEFAULT_PROFILE.regionalStudy)
    params.set('rs', profile.regionalStudy ? '1' : '0');
  if (profile.partner !== DEFAULT_PROFILE.partner) params.set('pt', profile.partner);
  if (profile.partnerHasSkillsAssessment !== DEFAULT_PROFILE.partnerHasSkillsAssessment)
    params.set('psa', profile.partnerHasSkillsAssessment ? '1' : '0');
  if (profile.prioritySkills) params.set('pr', '1');
  if (profile.allowPriorityStacking) params.set('stk', '1');
  if (profile.stateGroup && (profile.subclass === '190' || profile.subclass === '491')) {
    params.set('sg', String(profile.stateGroup));
  }

  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
  window.history.replaceState(null, '', nextUrl);
}
