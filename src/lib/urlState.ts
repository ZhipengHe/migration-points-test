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

const STORAGE_KEY = 'skilled-visa-points:profile:v1';
const VALID_SUBCLASSES: VisaSubclass[] = ['189', '190', '491'];
const VALID_ENGLISH = new Set<EnglishLevel>(ENGLISH_BANDS.map((b) => b.id));
const VALID_EDUCATION = new Set<EducationLevel>(EDUCATION_BANDS.map((b) => b.id));
const VALID_PARTNER = new Set<PartnerSituation>(PARTNER_BANDS.map((b) => b.id));

interface CompactSharePayload {
  v: 1;
  sc: VisaSubclass;
  dob: string;
  inv?: string;
  en: EnglishLevel;
  ed: EducationLevel;
  aw: number;
  ow?: number;
  sl: SkillLevel;
  as: boolean;
  cl?: boolean;
  rs?: boolean;
  st?: boolean;
  py?: boolean;
  pt: PartnerSituation;
  psa?: boolean;
  pr?: boolean;
  stk?: boolean;
  sg?: StateGroup | null;
}

function isIsoDate(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === 'number' ? Math.floor(val) : typeof val === 'string' ? Number.parseInt(val, 10) : NaN;
  if (Number.isNaN(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeProfile(raw: Partial<Record<keyof ApplicantProfile, unknown>>): ApplicantProfile {
  const p: ApplicantProfile = { ...DEFAULT_PROFILE };

  if (typeof raw.subclass === 'string' && VALID_SUBCLASSES.includes(raw.subclass as VisaSubclass)) {
    p.subclass = raw.subclass as VisaSubclass;
  }
  if (isIsoDate(raw.dob)) p.dob = raw.dob;
  if (isIsoDate(raw.invitationDate)) p.invitationDate = raw.invitationDate;
  if (typeof raw.english === 'string' && VALID_ENGLISH.has(raw.english as EnglishLevel)) {
    p.english = raw.english as EnglishLevel;
  }
  if (typeof raw.education === 'string' && VALID_EDUCATION.has(raw.education as EducationLevel)) {
    p.education = raw.education as EducationLevel;
  }

  p.australianWorkMonths = clampInt(raw.australianWorkMonths, p.australianWorkMonths, 0, 120);
  p.overseasWorkMonths = clampInt(raw.overseasWorkMonths, p.overseasWorkMonths, 0, 120 - p.australianWorkMonths);
  p.skillLevel = clampInt(raw.skillLevel, p.skillLevel, 1, 5) as SkillLevel;

  if (typeof raw.australianStudy === 'boolean') p.australianStudy = raw.australianStudy;
  if (typeof raw.communityLanguage === 'boolean') p.communityLanguage = raw.communityLanguage;
  if (typeof raw.regionalStudy === 'boolean') p.regionalStudy = raw.regionalStudy;
  if (typeof raw.specialistStem === 'boolean') p.specialistStem = raw.specialistStem;
  if (typeof raw.professionalYear === 'boolean') p.professionalYear = raw.professionalYear;

  if (typeof raw.partner === 'string' && VALID_PARTNER.has(raw.partner as PartnerSituation)) {
    p.partner = raw.partner as PartnerSituation;
  }
  if (typeof raw.partnerHasSkillsAssessment === 'boolean') {
    p.partnerHasSkillsAssessment = raw.partnerHasSkillsAssessment;
  }
  if (typeof raw.prioritySkills === 'boolean') p.prioritySkills = raw.prioritySkills;
  if (typeof raw.allowPriorityStacking === 'boolean') p.allowPriorityStacking = raw.allowPriorityStacking;

  const sgNum = clampInt(raw.stateGroup, 0, 0, 5);
  p.stateGroup =
    sgNum >= 1 && sgNum <= 5 && (p.subclass === '190' || p.subclass === '491')
      ? (sgNum as StateGroup)
      : null;

  // Enforce statutory dependencies on load
  if (p.regionalStudy || p.specialistStem) p.australianStudy = true;
  if (p.education !== 'doctorate' && p.education !== 'bachelor_or_masters') p.specialistStem = false;
  if (!p.prioritySkills || p.education === 'none') p.allowPriorityStacking = false;

  return p;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressString(str: string): Promise<{ compressed: boolean; encoded: string }> {
  const rawBytes = new TextEncoder().encode(str);
  if (typeof CompressionStream !== 'undefined') {
    try {
      const stream = new Blob([rawBytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      const compressedBuf = await new Response(stream).arrayBuffer();
      const compressedBytes = new Uint8Array(compressedBuf);
      if (compressedBytes.length < rawBytes.length) {
        return { compressed: true, encoded: bytesToBase64Url(compressedBytes) };
      }
    } catch {
      // Fall back to uncompressed base64url
    }
  }
  return { compressed: false, encoded: bytesToBase64Url(rawBytes) };
}

async function decompressString(encoded: string, compressed: boolean): Promise<string> {
  const bytes = base64UrlToBytes(encoded);
  if (compressed && typeof DecompressionStream !== 'undefined') {
    const stream = new Blob([bytes.buffer as ArrayBuffer])
      .stream()
      .pipeThrough(new DecompressionStream('deflate-raw'));
    const plainBuf = await new Response(stream).arrayBuffer();
    return new TextDecoder().decode(plainBuf);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Generates a hash-only encoded share URL (#pz=... or #p=...).
 * Fragment payloads never leave the browser in HTTP requests, Referer headers, or CDN logs.
 */
export async function createShareUrl(profile: ApplicantProfile, originAndPath?: string): Promise<string> {
  const payload: CompactSharePayload = {
    v: 1,
    sc: profile.subclass,
    dob: profile.dob,
    en: profile.english,
    ed: profile.education,
    aw: profile.australianWorkMonths,
    sl: profile.skillLevel,
    as: profile.australianStudy,
    pt: profile.partner,
  };

  if (profile.invitationDate !== DEFAULT_PROFILE.invitationDate) payload.inv = profile.invitationDate;
  if (profile.overseasWorkMonths > 0) payload.ow = profile.overseasWorkMonths;
  if (profile.communityLanguage) payload.cl = true;
  if (profile.regionalStudy) payload.rs = true;
  if (profile.specialistStem) payload.st = true;
  if (profile.professionalYear) payload.py = true;
  if (profile.partnerHasSkillsAssessment) payload.psa = true;
  if (profile.prioritySkills) payload.pr = true;
  if (profile.allowPriorityStacking) payload.stk = true;
  if (profile.stateGroup && (profile.subclass === '190' || profile.subclass === '491')) {
    payload.sg = profile.stateGroup;
  }

  const { compressed, encoded } = await compressString(JSON.stringify(payload));
  const prefix = compressed ? 'pz=' : 'p=';
  const base =
    originAndPath ??
    (typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '/');
  return `${base}#${prefix}${encoded}`;
}

export async function decodeShareHash(hash: string): Promise<ApplicantProfile | null> {
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!clean) return null;

  let compressed = false;
  let encoded = '';
  if (clean.startsWith('pz=')) {
    compressed = true;
    encoded = clean.slice(3);
  } else if (clean.startsWith('p=')) {
    compressed = false;
    encoded = clean.slice(2);
  } else {
    return null;
  }

  if (!encoded) return null;

  try {
    const json = await decompressString(encoded, compressed);
    const parsed = JSON.parse(json) as Partial<CompactSharePayload>;
    if (!parsed || parsed.v !== 1) return null;
    return sanitizeProfile({
      subclass: parsed.sc,
      dob: parsed.dob,
      invitationDate: parsed.inv ?? DEFAULT_PROFILE.invitationDate,
      english: parsed.en,
      education: parsed.ed,
      australianWorkMonths: parsed.aw,
      overseasWorkMonths: parsed.ow ?? 0,
      skillLevel: parsed.sl,
      australianStudy: parsed.as,
      communityLanguage: Boolean(parsed.cl),
      regionalStudy: Boolean(parsed.rs),
      specialistStem: Boolean(parsed.st),
      professionalYear: Boolean(parsed.py),
      partner: parsed.pt,
      partnerHasSkillsAssessment: Boolean(parsed.psa),
      prioritySkills: Boolean(parsed.pr),
      allowPriorityStacking: Boolean(parsed.stk),
      stateGroup: parsed.sg ?? null,
    });
  } catch {
    return null;
  }
}

/** Legacy query-string or plain-hash reader for backwards compatibility with older shared links. */
export function readProfileFromUrl(searchOrHash: string): ApplicantProfile {
  const clean = searchOrHash.replace(/^[?#]/, '');
  const params = new URLSearchParams(clean);
  return sanitizeProfile({
    subclass: params.get('v') ?? undefined,
    dob: params.get('dob') ?? undefined,
    invitationDate: params.get('inv') ?? undefined,
    english: params.get('en') ?? undefined,
    education: params.get('ed') ?? undefined,
    specialistStem: params.has('st') ? params.get('st') === '1' : undefined,
    professionalYear: params.has('py') ? params.get('py') === '1' : undefined,
    australianWorkMonths: params.has('aw') ? params.get('aw') : undefined,
    overseasWorkMonths: params.has('ow') ? params.get('ow') : undefined,
    skillLevel: params.has('sl') ? params.get('sl') : undefined,
    australianStudy: params.has('as') ? params.get('as') === '1' : undefined,
    communityLanguage: params.has('cl') ? params.get('cl') === '1' : undefined,
    regionalStudy: params.has('rs') ? params.get('rs') === '1' : undefined,
    partner: params.get('pt') ?? undefined,
    partnerHasSkillsAssessment: params.has('psa') ? params.get('psa') === '1' : undefined,
    prioritySkills: params.has('pr') ? params.get('pr') === '1' : undefined,
    allowPriorityStacking: params.has('stk') ? params.get('stk') === '1' : undefined,
    stateGroup: params.has('sg') ? params.get('sg') : undefined,
  });
}

export function hasLegacyProfileParams(searchOrHash: string): boolean {
  const clean = searchOrHash.replace(/^[?#]/, '');
  if (!clean || clean.startsWith('p=') || clean.startsWith('pz=')) return false;
  const params = new URLSearchParams(clean);
  return ['v', 'dob', 'en', 'ed', 'aw', 'ow', 'pt', 'sg'].some((k) => params.has(k));
}

export function loadStoredProfile(): ApplicantProfile {
  if (typeof window === 'undefined') return { ...DEFAULT_PROFILE };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<Record<keyof ApplicantProfile, unknown>>;
    return sanitizeProfile(parsed);
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveStoredProfile(profile: ApplicantProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Storage unavailable (private mode or quota)
  }
}
