export const SOURCES = {
  newRegulation: {
    id: 'F2026L01742',
    title: 'Migration Amendment (Points Test Reform) Regulations 2026 (F2026L01742)',
    url: 'https://www.legislation.gov.au/F2026L01742/asmade/text',
    registeredDate: '2026-12-15',
    commencementDate: '2027-07-01',
  },
  migrationRegulations: {
    id: 'F1996B03551',
    title: 'Migration Regulations 1994 (Schedule 6D & reg 2.26AC)',
    url: 'https://www.legislation.gov.au/F1996B03551/latest/text',
  },
  homeAffairs189: {
    title: 'Home Affairs: Points table for Skilled Independent visa (subclass 189)',
    url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-table',
  },
  homeAffairs190: {
    title: 'Home Affairs: Points table for Skilled Nominated visa (subclass 190)',
    url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-nominated-190/points-table',
  },
  homeAffairs491: {
    title: 'Home Affairs: Points table for Skilled Work Regional visa (subclass 491)',
    url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-work-regional-491/points-table',
  },
  repository: {
    title: 'GitHub repository',
    url: 'https://github.com/ZhipengHe/migration-points-test',
  },
  author: {
    name: 'Zhipeng He',
    url: 'https://zhipenghe.me',
  },
  lastChecked: '2026-12-15',
} as const;

export const CURRENT_PASS_MARK = 65; // Set by Ministerial Instrument IMMI 18/067 under s 96 Migration Act 1958; F2026L01742 does not set the 2027 pass mark.
export const PASS_MARK = CURRENT_PASS_MARK;
export const REFORM_DATE = '2027-07-01';
export const DAY_BEFORE_REFORM = '2027-06-30';
export const MAX_ELIGIBLE_AGE = 44;
export const MIN_ELIGIBLE_AGE = 18;
export const OLD_WORK_COMBINED_CAP = 20;

export type VisaSubclass = '189' | '190' | '491';
export type EnglishLevel = 'competent' | 'proficient' | 'superior';
export type EducationLevel =
  | 'doctorate'
  | 'bachelor_or_masters'
  | 'aus_diploma'
  | 'aus_trade'
  | 'assessed_qualification'
  | 'none';
export type SkillLevel = 1 | 2 | 3 | 4 | 5;
export type StateGroup = 1 | 2 | 3 | 4 | 5;

export type PartnerSituation =
  | 'single_or_aus_partner'
  | 'doctorate_superior'
  | 'doctorate_proficient'
  | 'doctorate_only'
  | 'bachelor_superior'
  | 'bachelor_proficient'
  | 'bachelor_only'
  | 'superior_only'
  | 'proficient_only'
  | 'competent_only'
  | 'ineligible_or_none';

export interface LegislationRef {
  item: string | null;
  url: string;
  part?: string;
}

export interface AgeBand {
  id: string;
  label: string;
  minAge: number;
  maxAge: number;
  oldPoints: number;
  newPoints: number;
  oldRef: LegislationRef;
  newRef: LegislationRef;
}

export interface EnglishBand {
  id: EnglishLevel;
  label: string;
  shortLabel: string;
  oldPoints: number;
  newPoints: number;
  oldRef: LegislationRef;
  newRef: LegislationRef;
}

export interface OldWorkBand {
  id: string;
  label: string;
  minMonths: number;
  maxMonths: number | null;
  points: number;
  ref: LegislationRef;
}

export interface NewWorkBand {
  id: string;
  skillLevel: SkillLevel;
  label: string;
  minMonths: number;
  points: number;
  ref: LegislationRef;
}

export interface EducationBand {
  id: EducationLevel;
  label: string;
  shortLabel: string;
  oldPoints: number;
  newPoints: number;
  oldRef: LegislationRef;
  newRef: LegislationRef;
}

export interface BonusItem {
  id:
    | 'priority_skills'
    | 'specialist_education'
    | 'professional_year'
    | 'australian_study'
    | 'community_language'
    | 'regional_study';
  label: string;
  shortLabel: string;
  oldPoints: number;
  newPoints: number;
  subclassesNew: VisaSubclass[];
  pending?: boolean;
  note?: string;
  oldRef: LegislationRef;
  newRef: LegislationRef;
}

export interface PartnerBand {
  id: PartnerSituation;
  label: string;
  shortLabel: string;
  oldPointsWithSkillsAssessment: number;
  oldPointsWithoutSkillsAssessment: number;
  usesSkillsAssessmentRule: boolean;
  newPoints: number;
  oldRef: LegislationRef;
  newRef: LegislationRef;
}

export interface NominationBand {
  subclass: '190' | '491';
  group: StateGroup;
  label: string;
  oldPoints: number;
  newPoints: number;
  pending: true;
  oldRef: LegislationRef;
  newRef: LegislationRef;
}

const OLD_URL = SOURCES.homeAffairs189.url;
const OLD_190_URL = SOURCES.homeAffairs190.url;
const OLD_491_URL = SOURCES.homeAffairs491.url;
const NEW_URL = SOURCES.newRegulation.url;

export const AGE_BANDS: AgeBand[] = [
  {
    id: 'age-18-20',
    label: '18 to 20',
    minAge: 18,
    maxAge: 20,
    oldPoints: 25,
    newPoints: 35,
    oldRef: { item: '6D11', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: '6D11', url: NEW_URL, part: 'Part 6D.1' },
  },
  {
    id: 'age-21-24',
    label: '21 to 24',
    minAge: 21,
    maxAge: 24,
    oldPoints: 25,
    newPoints: 40,
    oldRef: { item: '6D11', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: '6D12', url: NEW_URL, part: 'Part 6D.1' },
  },
  {
    id: 'age-25-29',
    label: '25 to 29',
    minAge: 25,
    maxAge: 29,
    oldPoints: 30,
    newPoints: 40,
    oldRef: { item: '6D12', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: '6D12', url: NEW_URL, part: 'Part 6D.1' },
  },
  {
    id: 'age-30-32',
    label: '30 to 32',
    minAge: 30,
    maxAge: 32,
    oldPoints: 30,
    newPoints: 32,
    oldRef: { item: '6D12', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: '6D13', url: NEW_URL, part: 'Part 6D.1' },
  },
  {
    id: 'age-33',
    label: '33',
    minAge: 33,
    maxAge: 33,
    oldPoints: 25,
    newPoints: 32,
    oldRef: { item: '6D13', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: '6D13', url: NEW_URL, part: 'Part 6D.1' },
  },
  {
    id: 'age-34-36',
    label: '34 to 36',
    minAge: 34,
    maxAge: 36,
    oldPoints: 25,
    newPoints: 24,
    oldRef: { item: '6D13', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: '6D14', url: NEW_URL, part: 'Part 6D.1' },
  },
  {
    id: 'age-37-39',
    label: '37 to 39',
    minAge: 37,
    maxAge: 39,
    oldPoints: 25,
    newPoints: 16,
    oldRef: { item: '6D13', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: '6D15', url: NEW_URL, part: 'Part 6D.1' },
  },
  {
    id: 'age-40-41',
    label: '40 to 41',
    minAge: 40,
    maxAge: 41,
    oldPoints: 15,
    newPoints: 8,
    oldRef: { item: '6D14', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: '6D16', url: NEW_URL, part: 'Part 6D.1' },
  },
  {
    id: 'age-42-43',
    label: '42 to 43',
    minAge: 42,
    maxAge: 43,
    oldPoints: 15,
    newPoints: 4,
    oldRef: { item: '6D14', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: '6D17', url: NEW_URL, part: 'Part 6D.1' },
  },
  {
    id: 'age-44',
    label: '44',
    minAge: 44,
    maxAge: 44,
    oldPoints: 15,
    newPoints: 0,
    oldRef: { item: '6D14', url: OLD_URL, part: 'Part 6D.1' },
    newRef: { item: null, url: NEW_URL, part: 'Part 6D.1' },
  },
];

export const ENGLISH_BANDS: EnglishBand[] = [
  {
    id: 'competent',
    label: 'Competent English (IELTS 6+ each or equivalent)',
    shortLabel: 'Competent',
    oldPoints: 0,
    newPoints: 0,
    oldRef: { item: null, url: OLD_URL, part: 'Part 6D.2' },
    newRef: { item: null, url: NEW_URL, part: 'Part 6D.2' },
  },
  {
    id: 'proficient',
    label: 'Proficient English (IELTS 7+ each or equivalent)',
    shortLabel: 'Proficient',
    oldPoints: 10,
    newPoints: 20,
    oldRef: { item: '6D22', url: OLD_URL, part: 'Part 6D.2' },
    newRef: { item: '6D22', url: NEW_URL, part: 'Part 6D.2' },
  },
  {
    id: 'superior',
    label: 'Superior English (IELTS 8+ each or equivalent)',
    shortLabel: 'Superior',
    oldPoints: 20,
    newPoints: 40,
    oldRef: { item: '6D21', url: OLD_URL, part: 'Part 6D.2' },
    newRef: { item: '6D21', url: NEW_URL, part: 'Part 6D.2' },
  },
];

export const OLD_OVERSEAS_WORK_BANDS: OldWorkBand[] = [
  {
    id: 'old-os-0',
    label: 'Under 3 years overseas',
    minMonths: 0,
    maxMonths: 35,
    points: 0,
    ref: { item: null, url: OLD_URL, part: 'Part 6D.3' },
  },
  {
    id: 'old-os-3',
    label: '3 to 4 years overseas (36 to 59 months)',
    minMonths: 36,
    maxMonths: 59,
    points: 5,
    ref: { item: '6D31', url: OLD_URL, part: 'Part 6D.3' },
  },
  {
    id: 'old-os-5',
    label: '5 to 7 years overseas (60 to 95 months)',
    minMonths: 60,
    maxMonths: 95,
    points: 10,
    ref: { item: '6D32', url: OLD_URL, part: 'Part 6D.3' },
  },
  {
    id: 'old-os-8',
    label: '8+ years overseas (96+ months)',
    minMonths: 96,
    maxMonths: null,
    points: 15,
    ref: { item: '6D33', url: OLD_URL, part: 'Part 6D.3' },
  },
];

export const OLD_AUSTRALIAN_WORK_BANDS: OldWorkBand[] = [
  {
    id: 'old-aus-0',
    label: 'Under 1 year in Australia',
    minMonths: 0,
    maxMonths: 11,
    points: 0,
    ref: { item: null, url: OLD_URL, part: 'Part 6D.4' },
  },
  {
    id: 'old-aus-1',
    label: '1 to 2 years in Australia (12 to 35 months)',
    minMonths: 12,
    maxMonths: 35,
    points: 5,
    ref: { item: '6D41', url: OLD_URL, part: 'Part 6D.4' },
  },
  {
    id: 'old-aus-3',
    label: '3 to 4 years in Australia (36 to 59 months)',
    minMonths: 36,
    maxMonths: 59,
    points: 10,
    ref: { item: '6D42', url: OLD_URL, part: 'Part 6D.4' },
  },
  {
    id: 'old-aus-5',
    label: '5 to 7 years in Australia (60 to 95 months)',
    minMonths: 60,
    maxMonths: 95,
    points: 15,
    ref: { item: '6D43', url: OLD_URL, part: 'Part 6D.4' },
  },
  {
    id: 'old-aus-8',
    label: '8+ years in Australia (96+ months)',
    minMonths: 96,
    maxMonths: null,
    points: 20,
    ref: { item: '6D44', url: OLD_URL, part: 'Part 6D.4' },
  },
];

export const NEW_WORK_BANDS: NewWorkBand[] = [
  {
    id: 'new-work-sl1',
    skillLevel: 1,
    label: '24+ months in last 10 years, ANZSCO Skill Level 1',
    minMonths: 24,
    points: 20,
    ref: { item: '6D31', url: NEW_URL, part: 'Part 6D.3' },
  },
  {
    id: 'new-work-sl2',
    skillLevel: 2,
    label: '24+ months in last 10 years, ANZSCO Skill Level 2',
    minMonths: 24,
    points: 10,
    ref: { item: '6D32', url: NEW_URL, part: 'Part 6D.3' },
  },
  {
    id: 'new-work-sl3',
    skillLevel: 3,
    label: 'ANZSCO Skill Level 3 (or under 24 months)',
    minMonths: 24,
    points: 0,
    ref: { item: null, url: NEW_URL, part: 'Part 6D.3' },
  },
  {
    id: 'new-work-sl4',
    skillLevel: 4,
    label: 'ANZSCO Skill Level 4',
    minMonths: 24,
    points: 0,
    ref: { item: null, url: NEW_URL, part: 'Part 6D.3' },
  },
  {
    id: 'new-work-sl5',
    skillLevel: 5,
    label: 'ANZSCO Skill Level 5',
    minMonths: 24,
    points: 0,
    ref: { item: null, url: NEW_URL, part: 'Part 6D.3' },
  },
];

export const EDUCATION_BANDS: EducationBand[] = [
  {
    id: 'doctorate',
    label: 'Doctorate (PhD) from an Australian or recognised institution',
    shortLabel: 'Doctorate',
    oldPoints: 20,
    newPoints: 50,
    oldRef: { item: '6D71', url: OLD_URL, part: 'Part 6D.7' },
    newRef: { item: '6D42', url: NEW_URL, part: 'Part 6D.4' },
  },
  {
    id: 'bachelor_or_masters',
    label: 'At least a bachelor degree (includes coursework or research master\'s)',
    shortLabel: 'Bachelor / Master\'s',
    oldPoints: 15,
    newPoints: 20,
    oldRef: { item: '6D72', url: OLD_URL, part: 'Part 6D.7' },
    newRef: { item: '6D43', url: NEW_URL, part: 'Part 6D.4' },
  },
  {
    id: 'aus_diploma',
    label: 'Australian diploma',
    shortLabel: 'Australian diploma',
    oldPoints: 10,
    newPoints: 10,
    oldRef: { item: '6D73', url: OLD_URL, part: 'Part 6D.7' },
    newRef: { item: '6D44', url: NEW_URL, part: 'Part 6D.4' },
  },
  {
    id: 'aus_trade',
    label: 'Australian trade qualification',
    shortLabel: 'Australian trade',
    oldPoints: 10,
    newPoints: 10,
    oldRef: { item: '6D74', url: OLD_URL, part: 'Part 6D.7' },
    newRef: { item: '6D45', url: NEW_URL, part: 'Part 6D.4' },
  },
  {
    id: 'assessed_qualification',
    label: 'Qualification recognised by the assessing authority',
    shortLabel: 'Assessed qualification',
    oldPoints: 10,
    newPoints: 10,
    oldRef: { item: '6D75', url: OLD_URL, part: 'Part 6D.7' },
    newRef: { item: '6D46', url: NEW_URL, part: 'Part 6D.4' },
  },
  {
    id: 'none',
    label: 'No recognised qualification claimed',
    shortLabel: 'None',
    oldPoints: 0,
    newPoints: 0,
    oldRef: { item: null, url: OLD_URL, part: 'Part 6D.7' },
    newRef: { item: null, url: NEW_URL, part: 'Part 6D.4' },
  },
];

export const BONUS_ITEMS: Record<BonusItem['id'], BonusItem> = {
  priority_skills: {
    id: 'priority_skills',
    label: 'Priority skills requirement (Minister\'s list, unpublished)',
    shortLabel: 'Priority skills',
    oldPoints: 0,
    newPoints: 50,
    subclassesNew: ['189', '190', '491'],
    pending: true,
    note: 'Sits in Part 6D.4 with education; under reg 2.26AC(4), only the single highest item in a Part is awarded.',
    oldRef: { item: null, url: OLD_URL },
    newRef: { item: '6D41', url: NEW_URL, part: 'Part 6D.4' },
  },
  specialist_education: {
    id: 'specialist_education',
    label: 'Specialist education (Australian STEM/ICT research master\'s or PhD)',
    shortLabel: 'Specialist STEM',
    oldPoints: 10,
    newPoints: 0,
    subclassesNew: [],
    note: 'Removed from 1 July 2027.',
    oldRef: { item: '6D7A1', url: OLD_URL, part: 'Part 6D.7A' },
    newRef: { item: null, url: NEW_URL },
  },
  professional_year: {
    id: 'professional_year',
    label: 'Professional Year in Australia (Accounting, ICT, Engineering)',
    shortLabel: 'Professional Year',
    oldPoints: 5,
    newPoints: 0,
    subclassesNew: [],
    note: 'Removed from 1 July 2027.',
    oldRef: { item: '6D121', url: OLD_URL, part: 'Part 6D.12' },
    newRef: { item: null, url: NEW_URL },
  },
  australian_study: {
    id: 'australian_study',
    label: 'Australian study requirement',
    shortLabel: 'Australian study',
    oldPoints: 5,
    newPoints: 5,
    subclassesNew: ['189', '190', '491'],
    oldRef: { item: '6D81', url: OLD_URL, part: 'Part 6D.8' },
    newRef: { item: '6D51', url: NEW_URL, part: 'Part 6D.5' },
  },
  community_language: {
    id: 'community_language',
    label: 'Credentialled community language (NAATI)',
    shortLabel: 'Community language',
    oldPoints: 5,
    newPoints: 5,
    subclassesNew: ['189', '190', '491'],
    oldRef: { item: '6D91', url: OLD_URL, part: 'Part 6D.9' },
    newRef: { item: '6D61', url: NEW_URL, part: 'Part 6D.6' },
  },
  regional_study: {
    id: 'regional_study',
    label: 'Study in designated regional Australia',
    shortLabel: 'Regional study',
    oldPoints: 5,
    newPoints: 5,
    subclassesNew: ['190', '491'],
    note: 'Applies to all subclasses under current law; restricted to Subclass 190 and 491 from 1 July 2027.',
    oldRef: { item: '6D101', url: OLD_URL, part: 'Part 6D.10' },
    newRef: { item: '6D71', url: NEW_URL, part: 'Part 6D.7' },
  },
};

export const PARTNER_BANDS: PartnerBand[] = [
  {
    id: 'single_or_aus_partner',
    label: 'Single, or partner is an Australian citizen or permanent resident',
    shortLabel: 'Single / Australian citizen or PR partner',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 10,
    usesSkillsAssessmentRule: false,
    newPoints: 20,
    oldRef: { item: '6D113', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: '6D81', url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'doctorate_superior',
    label: 'Partner: doctorate + superior English (under 45, same subclass)',
    shortLabel: 'Partner: Doctorate + Superior English',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 5,
    usesSkillsAssessmentRule: true,
    newPoints: 20,
    oldRef: { item: '6D111', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: '6D83', url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'doctorate_proficient',
    label: 'Partner: doctorate + proficient English',
    shortLabel: 'Partner: Doctorate + Proficient English',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 5,
    usesSkillsAssessmentRule: true,
    newPoints: 15,
    oldRef: { item: '6D111', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: '6D84', url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'doctorate_only',
    label: 'Partner: doctorate + competent English',
    shortLabel: 'Partner: Doctorate + Competent English',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 5,
    usesSkillsAssessmentRule: true,
    newPoints: 10,
    oldRef: { item: '6D111', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: '6D82', url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'bachelor_superior',
    label: 'Partner: bachelor (or higher) + superior English',
    shortLabel: 'Partner: Bachelor/Master\'s + Superior English',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 5,
    usesSkillsAssessmentRule: true,
    newPoints: 15,
    oldRef: { item: '6D111', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: '6D86', url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'bachelor_proficient',
    label: 'Partner: bachelor (or higher) + proficient English',
    shortLabel: 'Partner: Bachelor/Master\'s + Proficient English',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 5,
    usesSkillsAssessmentRule: true,
    newPoints: 10,
    oldRef: { item: '6D111', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: '6D87', url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'bachelor_only',
    label: 'Partner: bachelor (or higher) + competent English',
    shortLabel: 'Partner: Bachelor/Master\'s + Competent English',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 5,
    usesSkillsAssessmentRule: true,
    newPoints: 5,
    oldRef: { item: '6D111', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: '6D85', url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'superior_only',
    label: 'Partner: superior English only (no bachelor/PhD)',
    shortLabel: 'Partner: Superior English (no degree)',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 5,
    usesSkillsAssessmentRule: true,
    newPoints: 10,
    oldRef: { item: '6D111', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: '6D88', url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'proficient_only',
    label: 'Partner: proficient English only (no bachelor/PhD)',
    shortLabel: 'Partner: Proficient English (no degree)',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 5,
    usesSkillsAssessmentRule: true,
    newPoints: 5,
    oldRef: { item: '6D111', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: '6D89', url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'competent_only',
    label: 'Partner: competent English only (no bachelor/PhD)',
    shortLabel: 'Partner: Competent English only',
    oldPointsWithSkillsAssessment: 10,
    oldPointsWithoutSkillsAssessment: 5,
    usesSkillsAssessmentRule: true,
    newPoints: 0,
    oldRef: { item: '6D111', url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: null, url: NEW_URL, part: 'Part 6D.8' },
  },
  {
    id: 'ineligible_or_none',
    label: 'Partner: 45+ or under competent English',
    shortLabel: 'Partner: 45+ or under Competent English (0 pts)',
    oldPointsWithSkillsAssessment: 0,
    oldPointsWithoutSkillsAssessment: 0,
    usesSkillsAssessmentRule: false,
    newPoints: 0,
    oldRef: { item: null, url: OLD_URL, part: 'Part 6D.11' },
    newRef: { item: null, url: NEW_URL, part: 'Part 6D.8' },
  },
];

export const NOMINATION_OLD_POINTS: Record<VisaSubclass, { points: number; ref: LegislationRef }> = {
  '189': { points: 0, ref: { item: null, url: OLD_URL } },
  '190': { points: 5, ref: { item: '6D131', url: OLD_190_URL, part: 'Part 6D.13' } },
  '491': { points: 15, ref: { item: '6D132', url: OLD_491_URL, part: 'Part 6D.13' } },
};

export const NOMINATION_NEW_BANDS: NominationBand[] = [
  ...([1, 2, 3, 4, 5] as StateGroup[]).map((group) => ({
    subclass: '190' as const,
    group,
    label: `Subclass 190 nomination: State/Territory Group ${group}`,
    oldPoints: 5,
    newPoints: group * 5,
    pending: true as const,
    oldRef: { item: '6D131', url: OLD_190_URL, part: 'Part 6D.13' },
    newRef: { item: `6D9${group}`, url: NEW_URL, part: 'Part 6D.9' },
  })),
  ...([1, 2, 3, 4, 5] as StateGroup[]).map((group) => ({
    subclass: '491' as const,
    group,
    label: `Subclass 491 nomination or family sponsor: Group ${group}`,
    oldPoints: 15,
    newPoints: group * 5,
    pending: true as const,
    oldRef: { item: '6D132', url: OLD_491_URL, part: 'Part 6D.13' },
    newRef: { item: `6D10${group}`, url: NEW_URL, part: 'Part 6D.10' },
  })),
];

export interface FactorRangeSummary {
  id: string;
  label: string;
  oldMin: number;
  oldMax: number;
  newMin: number;
  newMax: number;
  note?: string;
}

export function getFactorRanges(subclass: VisaSubclass): FactorRangeSummary[] {
  const newRegionalMax = BONUS_ITEMS.regional_study.subclassesNew.includes(subclass)
    ? BONUS_ITEMS.regional_study.newPoints
    : 0;
  const oldSmallMax =
    BONUS_ITEMS.specialist_education.oldPoints +
    BONUS_ITEMS.professional_year.oldPoints +
    BONUS_ITEMS.australian_study.oldPoints +
    BONUS_ITEMS.community_language.oldPoints +
    BONUS_ITEMS.regional_study.oldPoints;
  const newSmallMax =
    BONUS_ITEMS.australian_study.newPoints +
    BONUS_ITEMS.community_language.newPoints +
    newRegionalMax;

  return [
    {
      id: 'age',
      label: 'Age (18 to 44)',
      oldMin: Math.min(...AGE_BANDS.map((b) => b.oldPoints)),
      oldMax: Math.max(...AGE_BANDS.map((b) => b.oldPoints)),
      newMin: Math.min(...AGE_BANDS.map((b) => b.newPoints)),
      newMax: Math.max(...AGE_BANDS.map((b) => b.newPoints)),
    },
    {
      id: 'english',
      label: 'English',
      oldMin: Math.min(...ENGLISH_BANDS.map((b) => b.oldPoints)),
      oldMax: Math.max(...ENGLISH_BANDS.map((b) => b.oldPoints)),
      newMin: Math.min(...ENGLISH_BANDS.map((b) => b.newPoints)),
      newMax: Math.max(...ENGLISH_BANDS.map((b) => b.newPoints)),
    },
    {
      id: 'education',
      label: 'Education (Part 6D.4)',
      oldMin: 0,
      oldMax: Math.max(...EDUCATION_BANDS.map((b) => b.oldPoints)),
      newMin: 0,
      newMax: Math.max(...EDUCATION_BANDS.map((b) => b.newPoints)),
      note: 'Priority skills (6D41) is also 50 pts inside Part 6D.4.',
    },
    {
      id: 'work',
      label: 'Skilled employment',
      oldMin: 0,
      oldMax: OLD_WORK_COMBINED_CAP,
      newMin: 0,
      newMax: Math.max(...NEW_WORK_BANDS.map((b) => b.points)),
    },
    {
      id: 'partner',
      label: 'Partner / single',
      oldMin: 0,
      oldMax: Math.max(...PARTNER_BANDS.map((b) => b.oldPointsWithSkillsAssessment)),
      newMin: 0,
      newMax: Math.max(...PARTNER_BANDS.map((b) => b.newPoints)),
    },
    {
      id: 'bonuses',
      label: 'Study, STEM, PY & language',
      oldMin: 0,
      oldMax: oldSmallMax,
      newMin: 0,
      newMax: newSmallMax,
    },
  ];
}

export type PeerPoolId = 'overall' | 'degree-sl1' | 'stem-phd' | 'tech-sl2' | 'trades-sl3';

export function getConfirmedCeiling(subclass: VisaSubclass): { oldMax: number; newMax: number } {
  const ranges = getFactorRanges(subclass);
  const oldBase = ranges.reduce((sum, r) => sum + r.oldMax, 0);
  const newBase = ranges.reduce((sum, r) => sum + r.newMax, 0);
  return {
    oldMax: oldBase + NOMINATION_OLD_POINTS[subclass].points,
    newMax: newBase,
  };
}

export function getPeerCeiling(
  subclass: VisaSubclass,
  poolId: PeerPoolId,
): { oldMax: number; newMax: number; maxTag: string } {
  const full = getConfirmedCeiling(subclass);
  switch (poolId) {
    case 'overall':
      return { ...full, maxTag: 'full max' };
    case 'stem-phd':
      return { ...full, maxTag: 'PhD max' };
    case 'degree-sl1':
      // Bachelor/Master's cap (15 -> 20) and no Specialist STEM research bonus (10 -> 0)
      return { oldMax: full.oldMax - 15, newMax: full.newMax - 30, maxTag: 'degree max' };
    case 'tech-sl2':
      // Up to Bachelor (15 -> 20), no STEM/PY (15 -> 0), SL2 work (20 -> 10)
      return { oldMax: full.oldMax - 20, newMax: full.newMax - 40, maxTag: 'SL2 max' };
    case 'trades-sl3':
      // Trade/diploma (10 -> 10), no STEM/PY (15 -> 0), SL3-5 work (20 -> 0)
      return { oldMax: full.oldMax - 25, newMax: full.newMax - 60, maxTag: 'trade max' };
  }
}

export function inferPeerPool(profile: Pick<ApplicantProfile, 'skillLevel' | 'education' | 'specialistStem'>): PeerPoolId {
  if (profile.skillLevel >= 3) return 'trades-sl3';
  if (profile.skillLevel === 2) return 'tech-sl2';
  if (profile.education === 'doctorate' || profile.specialistStem) return 'stem-phd';
  return 'degree-sl1';
}

export interface ApplicantProfile {
  subclass: VisaSubclass;
  dob: string; // YYYY-MM-DD
  invitationDate: string; // YYYY-MM-DD
  english: EnglishLevel;
  education: EducationLevel;
  specialistStem: boolean;
  professionalYear: boolean;
  australianWorkMonths: number;
  overseasWorkMonths: number;
  skillLevel: SkillLevel;
  australianStudy: boolean;
  communityLanguage: boolean;
  regionalStudy: boolean;
  partner: PartnerSituation;
  partnerHasSkillsAssessment: boolean;
  prioritySkills: boolean;
  allowPriorityStacking: boolean;
  stateGroup: StateGroup | null;
}

export interface SampleApplicantFixture {
  id: number;
  name: string;
  summary: string;
  age: number;
  expectedOld: number;
  expectedNew: number;
  profile: Omit<ApplicantProfile, 'dob' | 'invitationDate'>;
}

export const SAMPLE_APPLICANTS: SampleApplicantFixture[] = [
  {
    id: 1,
    name: 'PhD grad, superior English, 2 yrs work',
    summary: 'Age 28, Aus STEM PhD, 24m SL1 Aus work, superior English, single, Aus study',
    age: 28,
    expectedOld: 100,
    expectedNew: 175,
    profile: {
      subclass: '189',
      english: 'superior',
      education: 'doctorate',
      specialistStem: true,
      professionalYear: false,
      australianWorkMonths: 24,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 2,
    name: 'PhD grad, proficient English, 2 yrs work',
    summary: 'Age 28, Aus STEM PhD, 24m SL1 Aus work, proficient English, single, Aus study',
    age: 28,
    expectedOld: 90,
    expectedNew: 155,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'doctorate',
      specialistStem: true,
      professionalYear: false,
      australianWorkMonths: 24,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 3,
    name: 'Fresh PhD grad, little work',
    summary: 'Age 27, Aus STEM PhD, <12m work, proficient English, single, Aus study',
    age: 27,
    expectedOld: 85,
    expectedNew: 135,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'doctorate',
      specialistStem: true,
      professionalYear: false,
      australianWorkMonths: 6,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 4,
    name: 'Mid-career bachelor, 5 yrs Aus work',
    summary: 'Age 34, bachelor, 60m SL1 Aus work, superior English, single, Aus study',
    age: 34,
    expectedOld: 90,
    expectedNew: 129,
    profile: {
      subclass: '189',
      english: 'superior',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 60,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 5,
    name: 'Coursework master\'s grad, 1 yr work',
    summary: 'Age 27, master\'s, 12m SL1 Aus work, superior English, single, Aus study',
    age: 27,
    expectedOld: 85,
    expectedNew: 125,
    profile: {
      subclass: '189',
      english: 'superior',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 12,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 6,
    name: 'Experienced worker, age 38',
    summary: 'Age 38, overseas bachelor, 8+ yrs SL1 work (old 20 cap), superior English, single',
    age: 38,
    expectedOld: 90,
    expectedNew: 116,
    profile: {
      subclass: '189',
      english: 'superior',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 12,
      overseasWorkMonths: 96,
      skillLevel: 1,
      australianStudy: false,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 7,
    name: 'Points stacker (STEM + PY + NAATI + regional)',
    summary: 'Age 26, Aus STEM research master\'s, PY, NAATI, regional study, proficient English, single',
    age: 26,
    expectedOld: 95,
    expectedNew: 110,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'bachelor_or_masters',
      specialistStem: true,
      professionalYear: true,
      australianWorkMonths: 0,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: true,
      regionalStudy: true,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 8,
    name: 'Experienced worker, age 41',
    summary: 'Age 41, overseas bachelor, 8+ yrs SL1 work (old 20 cap), superior English, single',
    age: 41,
    expectedOld: 80,
    expectedNew: 108,
    profile: {
      subclass: '189',
      english: 'superior',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 12,
      overseasWorkMonths: 96,
      skillLevel: 1,
      australianStudy: false,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 9,
    name: 'Young bachelor grad, age 24',
    summary: 'Age 24, bachelor, proficient English, no work, single, Aus study',
    age: 24,
    expectedOld: 65,
    expectedNew: 105,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 0,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 10,
    name: 'Master\'s grad + skilled partner',
    summary: 'Age 29, master\'s, proficient English, partner bachelor + proficient (old skills assessment), Aus study',
    age: 29,
    expectedOld: 70,
    expectedNew: 95,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 0,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'bachelor_proficient',
      partnerHasSkillsAssessment: true,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 11,
    name: 'Trade worker (ANZSCO SL3), 3 yrs Aus work',
    summary: 'Age 30, Aus trade qual, 36m SL3 Aus work, proficient English, single, Aus study',
    age: 30,
    expectedOld: 75,
    expectedNew: 87,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'aus_trade',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 36,
      overseasWorkMonths: 0,
      skillLevel: 3,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 12,
    name: 'Master\'s grad + partner (competent English only)',
    summary: 'Age 29, master\'s, proficient English, partner with competent English only, Aus study',
    age: 29,
    expectedOld: 65,
    expectedNew: 85,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 0,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'competent_only',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
];

export interface PeerApplicantFixture {
  id: string;
  name: string;
  shortLabel: string;
  compactLabel: string;
  summary: string;
  age: number;
  expectedOld: number;
  expectedNew: number;
  profile: Omit<ApplicantProfile, 'dob' | 'invitationDate'>;
}

export interface PeerPoolDefinition {
  id: PeerPoolId;
  label: string;
  shortLabel: string;
  examples: string;
  takeaway: string;
  priorityTakeaway?: string;
  defaultInspectId: string;
  supportsPriorityToggle?: boolean;
  applicants: PeerApplicantFixture[];
}

const OVERALL_SHORT_NAMES: Record<number, { shortLabel: string; compactLabel: string }> = {
  1: { shortLabel: 'PhD + Superior (28)', compactLabel: 'PhD + Superior' },
  2: { shortLabel: 'PhD + Proficient (28)', compactLabel: 'PhD + Proficient' },
  3: { shortLabel: 'Fresh PhD, <1y (27)', compactLabel: 'Fresh PhD (27)' },
  4: { shortLabel: 'Mid-career, 5y (34)', compactLabel: 'Mid-career (34)' },
  5: { shortLabel: 'Master\'s + Superior (27)', compactLabel: 'Master\'s + Sup.' },
  6: { shortLabel: 'Worker, 8y+ (38)', compactLabel: 'Worker 8y+ (38)' },
  7: { shortLabel: 'Points stacker (26)', compactLabel: 'Points stacker' },
  8: { shortLabel: 'Worker, 8y+ (41)', compactLabel: 'Worker 8y+ (41)' },
  9: { shortLabel: 'Young grad (24)', compactLabel: 'Young grad (24)' },
  10: { shortLabel: 'Master\'s + skilled partner', compactLabel: 'Skilled partner' },
  11: { shortLabel: 'Trade SL3, 3y (30)', compactLabel: 'Trade SL3 (30)' },
  12: { shortLabel: 'Master\'s + comp. partner', compactLabel: 'Comp. partner' },
};

export const PEER_POOLS: PeerPoolDefinition[] = [
  {
    id: 'overall',
    label: 'All types',
    shortLabel: 'All',
    examples: 'Cross-occupation snapshot (12 profiles)',
    takeaway:
      'Surface view: PhDs jump to the top and trades sink to the bottom. Invitations are issued by occupation, so switch a pool to see who actually competes.',
    defaultInspectId: 'sample-7',
    applicants: SAMPLE_APPLICANTS.map((s) => ({
      id: `sample-${s.id}`,
      name: s.name,
      shortLabel: OVERALL_SHORT_NAMES[s.id]?.shortLabel ?? s.name,
      compactLabel: OVERALL_SHORT_NAMES[s.id]?.compactLabel ?? s.name,
      summary: s.summary,
      age: s.age,
      expectedOld: s.expectedOld,
      expectedNew: s.expectedNew,
      profile: s.profile,
    })),
  },
  {
    id: 'degree-sl1',
    label: 'Degree (SL1)',
    shortLabel: 'Degree SL1',
    examples: 'Nurses, teachers, accountants, allied health',
    takeaway:
      'Few PhDs apply in these occupations. Age, Superior English (+20 gap), 24m work and partner rules reshuffle the queue.',
    defaultInspectId: 'deg-fresh-sup-24',
    applicants: [
      {
        id: 'deg-young-sup-2y',
        name: 'Young grad, Superior English, 2 yrs work',
        shortLabel: 'Young + Superior, 2y (27)',
        compactLabel: 'Young Sup. 2y (27)',
        summary: 'Age 27, bachelor/master\'s, 24m SL1 Aus work, Superior English, single, Aus study',
        age: 27,
        expectedOld: 85,
        expectedNew: 145,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'bachelor_or_masters',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 24,
          overseasWorkMonths: 0,
          skillLevel: 1,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'deg-mid-5y',
        name: 'Mid-career grad, Superior English, 5 yrs work',
        shortLabel: 'Mid-career, 5y (34)',
        compactLabel: 'Mid-career 5y (34)',
        summary: 'Age 34, bachelor/master\'s, 60m SL1 Aus work, Superior English, single, Aus study',
        age: 34,
        expectedOld: 90,
        expectedNew: 129,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'bachelor_or_masters',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 60,
          overseasWorkMonths: 0,
          skillLevel: 1,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'deg-fresh-sup-24',
        name: 'Fresh grad, Superior English, no work',
        shortLabel: 'Fresh grad + Sup., 0y (24)',
        compactLabel: 'Fresh Sup. (24)',
        summary: 'Age 24, bachelor, Superior English, 0m work, single, Aus study',
        age: 24,
        expectedOld: 75,
        expectedNew: 125,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'bachelor_or_masters',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 0,
          overseasWorkMonths: 0,
          skillLevel: 1,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'deg-senior-38',
        name: 'Senior worker, 8+ yrs work (age 38)',
        shortLabel: 'Senior worker, 8y (38)',
        compactLabel: 'Senior 8y (38)',
        summary: 'Age 38, overseas degree, 8+ yrs SL1 work, Superior English, single',
        age: 38,
        expectedOld: 90,
        expectedNew: 116,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'bachelor_or_masters',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 12,
          overseasWorkMonths: 96,
          skillLevel: 1,
          australianStudy: false,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'deg-stacker',
        name: 'Bonus stacker (PY + NAATI + regional)',
        shortLabel: 'Bonus stacker (26)',
        compactLabel: 'Bonus stacker',
        summary: 'Age 26, bachelor/master\'s, PY, NAATI, regional study, Proficient English, single',
        age: 26,
        expectedOld: 85,
        expectedNew: 110,
        profile: {
          subclass: '189',
          english: 'proficient',
          education: 'bachelor_or_masters',
          specialistStem: false,
          professionalYear: true,
          australianWorkMonths: 0,
          overseasWorkMonths: 0,
          skillLevel: 1,
          australianStudy: true,
          communityLanguage: true,
          regionalStudy: true,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'deg-partner-skilled',
        name: 'Experienced + skilled partner, 3 yrs work',
        shortLabel: 'Skilled partner, 3y (32)',
        compactLabel: 'Skilled partner',
        summary: 'Age 32, degree, 36m SL1 Aus work, Proficient English, partner degree + Proficient (SA)',
        age: 32,
        expectedOld: 80,
        expectedNew: 107,
        profile: {
          subclass: '189',
          english: 'proficient',
          education: 'bachelor_or_masters',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 36,
          overseasWorkMonths: 0,
          skillLevel: 1,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'bachelor_proficient',
          partnerHasSkillsAssessment: true,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'deg-partner-comp',
        name: 'Grad + partner (competent English only)',
        shortLabel: 'Comp. partner, 1y (29)',
        compactLabel: 'Comp. partner',
        summary: 'Age 29, degree, 12m SL1 Aus work, Proficient English, partner competent English only',
        age: 29,
        expectedOld: 70,
        expectedNew: 85,
        profile: {
          subclass: '189',
          english: 'proficient',
          education: 'bachelor_or_masters',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 12,
          overseasWorkMonths: 0,
          skillLevel: 1,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'competent_only',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
    ],
  },
  {
    id: 'stem-phd',
    label: 'STEM & PhD',
    shortLabel: 'STEM & PhD',
    examples: 'Software/AI, engineering, life sciences, researchers',
    takeaway:
      'PhD holders and degree grads share ANZSCO codes here, widening the PhD lead over a bachelor/master\'s from +5/+15 to +30.',
    priorityTakeaway:
      'On the Priority Skills list (6D41), everyone gets 50 pts in Part 6D.4 instead of education points, wiping out the PhD lead.',
    defaultInspectId: 'stem-stacker',
    supportsPriorityToggle: true,
    applicants: [
      {
        id: 'stem-phd-sup-2y',
        name: 'PhD grad, Superior English, 2 yrs work',
        shortLabel: 'PhD + Superior, 2y (28)',
        compactLabel: 'PhD + Superior',
        summary: 'Age 28, Aus STEM PhD, 24m SL1 Aus work, Superior English, single, Aus study',
        age: 28,
        expectedOld: 100,
        expectedNew: 175,
        profile: SAMPLE_APPLICANTS[0].profile,
      },
      {
        id: 'stem-phd-prof-2y',
        name: 'PhD grad, Proficient English, 2 yrs work',
        shortLabel: 'PhD + Proficient, 2y (28)',
        compactLabel: 'PhD + Proficient',
        summary: 'Age 28, Aus STEM PhD, 24m SL1 Aus work, Proficient English, single, Aus study',
        age: 28,
        expectedOld: 90,
        expectedNew: 155,
        profile: SAMPLE_APPLICANTS[1].profile,
      },
      {
        id: 'stem-phd-fresh',
        name: 'Fresh PhD grad, under 1 yr work',
        shortLabel: 'Fresh PhD, <1y (27)',
        compactLabel: 'Fresh PhD (27)',
        summary: 'Age 27, Aus STEM PhD, 6m SL1 Aus work, Proficient English, single, Aus study',
        age: 27,
        expectedOld: 85,
        expectedNew: 135,
        profile: SAMPLE_APPLICANTS[2].profile,
      },
      {
        id: 'stem-mid-bach-5y',
        name: 'Mid-career bachelor, 5 yrs Aus work',
        shortLabel: 'Mid-career Bach., 5y (34)',
        compactLabel: 'Mid-career (34)',
        summary: 'Age 34, bachelor, 60m SL1 Aus work, Superior English, single, Aus study',
        age: 34,
        expectedOld: 90,
        expectedNew: 129,
        profile: SAMPLE_APPLICANTS[3].profile,
      },
      {
        id: 'stem-masters-sup-1y',
        name: 'Coursework master\'s, Superior English, 1 yr work',
        shortLabel: 'Master\'s + Sup., 1y (27)',
        compactLabel: 'Master\'s + Sup.',
        summary: 'Age 27, master\'s, 12m SL1 Aus work, Superior English, single, Aus study',
        age: 27,
        expectedOld: 85,
        expectedNew: 125,
        profile: SAMPLE_APPLICANTS[4].profile,
      },
      {
        id: 'stem-senior-38',
        name: 'Senior engineer/dev, 8+ yrs work (age 38)',
        shortLabel: 'Senior Bach., 8y (38)',
        compactLabel: 'Senior 8y (38)',
        summary: 'Age 38, overseas degree, 8+ yrs SL1 work, Superior English, single',
        age: 38,
        expectedOld: 90,
        expectedNew: 116,
        profile: SAMPLE_APPLICANTS[5].profile,
      },
      {
        id: 'stem-stacker',
        name: 'STEM bonus stacker (Res. master\'s + PY + NAATI + regional)',
        shortLabel: 'STEM stacker (26)',
        compactLabel: 'STEM stacker',
        summary: 'Age 26, Aus STEM research master\'s, PY, NAATI, regional study, Proficient English, single',
        age: 26,
        expectedOld: 95,
        expectedNew: 110,
        profile: SAMPLE_APPLICANTS[6].profile,
      },
    ],
  },
  {
    id: 'tech-sl2',
    label: 'Tech (SL2)',
    shortLabel: 'Tech SL2',
    examples: 'Chefs, enrolled nurses, engineering & ICT technicians',
    takeaway:
      'SL2 work caps at 10 pts for 2+ years (down from up to 20). Younger, Superior-English technicians overtake 8-year workers.',
    defaultInspectId: 'sl2-senior-8y',
    applicants: [
      {
        id: 'sl2-young-sup-2y',
        name: 'Young technician, Superior English, 2 yrs work',
        shortLabel: 'Young + Superior, 2y (26)',
        compactLabel: 'Young Sup. 2y',
        summary: 'Age 26, Aus diploma, 24m SL2 Aus work, Superior English, single, Aus study',
        age: 26,
        expectedOld: 80,
        expectedNew: 125,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'aus_diploma',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 24,
          overseasWorkMonths: 0,
          skillLevel: 2,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'sl2-fresh-sup-24',
        name: 'Fresh diploma grad, Superior English, no work',
        shortLabel: 'Fresh + Superior, 0y (24)',
        compactLabel: 'Fresh Sup. (24)',
        summary: 'Age 24, Aus diploma, 0m work, Superior English, single, Aus study',
        age: 24,
        expectedOld: 70,
        expectedNew: 115,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'aus_diploma',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 0,
          overseasWorkMonths: 0,
          skillLevel: 2,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'sl2-mid-5y',
        name: 'Mid-career technician, Superior English, 5 yrs work',
        shortLabel: 'Mid-career, 5y (34)',
        compactLabel: 'Mid-career (34)',
        summary: 'Age 34, Aus diploma, 60m SL2 Aus work, Superior English, single, Aus study',
        age: 34,
        expectedOld: 85,
        expectedNew: 109,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'aus_diploma',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 60,
          overseasWorkMonths: 0,
          skillLevel: 2,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'sl2-prof-2y',
        name: 'Technician, Proficient English, 2 yrs work',
        shortLabel: 'Proficient, 2y (28)',
        compactLabel: 'Prof. 2y (28)',
        summary: 'Age 28, Aus diploma, 24m SL2 Aus work, Proficient English, single, Aus study',
        age: 28,
        expectedOld: 70,
        expectedNew: 105,
        profile: {
          subclass: '189',
          english: 'proficient',
          education: 'aus_diploma',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 24,
          overseasWorkMonths: 0,
          skillLevel: 2,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'sl2-senior-8y',
        name: 'Experienced technician, 8 yrs Aus work (age 39)',
        shortLabel: 'Experienced, 8y (39)',
        compactLabel: 'Exp. 8y (39)',
        summary: 'Age 39, Aus diploma, 96m SL2 Aus work, Superior English, single, Aus study',
        age: 39,
        expectedOld: 90,
        expectedNew: 101,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'aus_diploma',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 96,
          overseasWorkMonths: 0,
          skillLevel: 2,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'sl2-partner-3y',
        name: 'Technician + partner (competent English only)',
        shortLabel: 'Comp. partner, 3y (32)',
        compactLabel: 'Comp. partner',
        summary: 'Age 32, Aus diploma, 36m SL2 Aus work, Proficient English, partner competent only',
        age: 32,
        expectedOld: 70,
        expectedNew: 77,
        profile: {
          subclass: '189',
          english: 'proficient',
          education: 'aus_diploma',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 36,
          overseasWorkMonths: 0,
          skillLevel: 2,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'competent_only',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
    ],
  },
  {
    id: 'trades-sl3',
    label: 'Trades (SL3–5)',
    shortLabel: 'Trades SL3–5',
    examples: 'Carpenters, electricians, plumbers, mechanics',
    takeaway:
      'No PhDs compete here, and all SL3 work drops to 0. Newly qualified tradies with Superior English overtake 8-year experienced tradies.',
    defaultInspectId: 'tr-senior-8y',
    applicants: [
      {
        id: 'tr-young-sup-0y',
        name: 'Newly qualified tradie, Superior English, no work',
        shortLabel: 'Fresh tradie + Sup. (24)',
        compactLabel: 'Fresh Sup. (24)',
        summary: 'Age 24, Aus trade qual, 0m work, Superior English, single, Aus study',
        age: 24,
        expectedOld: 70,
        expectedNew: 115,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'aus_trade',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 0,
          overseasWorkMonths: 0,
          skillLevel: 3,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'tr-sup-3y',
        name: 'Trade worker, Superior English, 3 yrs Aus work',
        shortLabel: 'Tradie + Sup., 3y (31)',
        compactLabel: 'Tradie Sup. (31)',
        summary: 'Age 31, Aus trade qual, 36m SL3 Aus work, Superior English, single, Aus study',
        age: 31,
        expectedOld: 85,
        expectedNew: 107,
        profile: {
          subclass: '189',
          english: 'superior',
          education: 'aus_trade',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 36,
          overseasWorkMonths: 0,
          skillLevel: 3,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'tr-young-prof-1y',
        name: 'Young trade worker, Proficient English, 1 yr work',
        shortLabel: 'Young tradie, 1y (26)',
        compactLabel: 'Young 1y (26)',
        summary: 'Age 26, Aus trade qual, 12m SL3 Aus work, Proficient English, single, Aus study',
        age: 26,
        expectedOld: 70,
        expectedNew: 95,
        profile: {
          subclass: '189',
          english: 'proficient',
          education: 'aus_trade',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 12,
          overseasWorkMonths: 0,
          skillLevel: 3,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'tr-prof-3y',
        name: 'Trade worker, Proficient English, 3 yrs Aus work',
        shortLabel: 'Tradie + Prof., 3y (30)',
        compactLabel: 'Tradie 3y (30)',
        summary: 'Age 30, Aus trade qual, 36m SL3 Aus work, Proficient English, single, Aus study',
        age: 30,
        expectedOld: 75,
        expectedNew: 87,
        profile: {
          subclass: '189',
          english: 'proficient',
          education: 'aus_trade',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 36,
          overseasWorkMonths: 0,
          skillLevel: 3,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'tr-senior-8y',
        name: 'Experienced tradie, 8 yrs Aus work (age 38)',
        shortLabel: 'Senior tradie, 8y (38)',
        compactLabel: 'Senior 8y (38)',
        summary: 'Age 38, Aus trade qual, 96m SL3 Aus work, Proficient English, single, Aus study',
        age: 38,
        expectedOld: 80,
        expectedNew: 71,
        profile: {
          subclass: '189',
          english: 'proficient',
          education: 'aus_trade',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 96,
          overseasWorkMonths: 0,
          skillLevel: 3,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'single_or_aus_partner',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
      {
        id: 'tr-partner-5y',
        name: 'Partnered tradie (competent English only), 5 yrs work',
        shortLabel: 'Comp. partner, 5y (35)',
        compactLabel: 'Comp. partner',
        summary: 'Age 35, Aus trade qual, 60m SL3 Aus work, Proficient English, partner competent only',
        age: 35,
        expectedOld: 70,
        expectedNew: 59,
        profile: {
          subclass: '189',
          english: 'proficient',
          education: 'aus_trade',
          specialistStem: false,
          professionalYear: false,
          australianWorkMonths: 60,
          overseasWorkMonths: 0,
          skillLevel: 3,
          australianStudy: true,
          communityLanguage: false,
          regionalStudy: false,
          partner: 'competent_only',
          partnerHasSkillsAssessment: false,
          prioritySkills: false,
          allowPriorityStacking: false,
          stateGroup: null,
        },
      },
    ],
  },
];

export interface PresetProfile {
  id: string;
  label: string;
  age: number;
  profile: Omit<ApplicantProfile, 'dob' | 'invitationDate'>;
}

export const PRESET_PROFILES: PresetProfile[] = [
  {
    id: 'aus-grad',
    label: 'Aus grad (25)',
    age: 25,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 12,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 'phd-28',
    label: 'PhD (28)',
    age: 28,
    profile: {
      subclass: '189',
      english: 'superior',
      education: 'doctorate',
      specialistStem: true,
      professionalYear: false,
      australianWorkMonths: 24,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 'mid-career',
    label: 'Mid-career (34)',
    age: 34,
    profile: {
      subclass: '189',
      english: 'superior',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 60,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 'offshore-family',
    label: 'Offshore family (39)',
    age: 39,
    profile: {
      subclass: '189',
      english: 'superior',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 0,
      overseasWorkMonths: 96,
      skillLevel: 1,
      australianStudy: false,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'bachelor_proficient',
      partnerHasSkillsAssessment: true,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 'bonus-stacker',
    label: 'Bonus stacker (26)',
    age: 26,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'bachelor_or_masters',
      specialistStem: true,
      professionalYear: true,
      australianWorkMonths: 0,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: true,
      regionalStudy: true,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 'trade-worker',
    label: 'Trade worker (31)',
    age: 31,
    profile: {
      subclass: '189',
      english: 'proficient',
      education: 'aus_trade',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 36,
      overseasWorkMonths: 0,
      skillLevel: 3,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: false,
      partner: 'single_or_aus_partner',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: null,
    },
  },
  {
    id: 'regional-491',
    label: 'Regional 491 (32)',
    age: 32,
    profile: {
      subclass: '491',
      english: 'proficient',
      education: 'bachelor_or_masters',
      specialistStem: false,
      professionalYear: false,
      australianWorkMonths: 24,
      overseasWorkMonths: 0,
      skillLevel: 1,
      australianStudy: true,
      communityLanguage: false,
      regionalStudy: true,
      partner: 'competent_only',
      partnerHasSkillsAssessment: false,
      prioritySkills: false,
      allowPriorityStacking: false,
      stateGroup: 3,
    },
  },
];

export const DEFAULT_PROFILE: ApplicantProfile = {
  subclass: '189',
  dob: '1997-08-15', // Age 29 on 1 July 2027, turning 30 in Aug 2027 (a great default for showing the age-30 cliff!)
  invitationDate: REFORM_DATE,
  english: 'proficient',
  education: 'bachelor_or_masters',
  specialistStem: false,
  professionalYear: false,
  australianWorkMonths: 18,
  overseasWorkMonths: 0,
  skillLevel: 1,
  australianStudy: true,
  communityLanguage: false,
  regionalStudy: false,
  partner: 'single_or_aus_partner',
  partnerHasSkillsAssessment: false,
  prioritySkills: false,
  allowPriorityStacking: false,
  stateGroup: null,
};
