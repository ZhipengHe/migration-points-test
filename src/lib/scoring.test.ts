import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PROFILE,
  PEER_POOLS,
  PRESET_PROFILES,
  SAMPLE_APPLICANTS,
  getConfirmedCeiling,
  getPeerCeiling,
  inferPeerPool,
  type ApplicantProfile,
} from '../data/pointsTables';
import {
  computeAgeOnDate,
  computeScoreLevers,
  dobForAgeOnDate,
  evaluatePeerPool,
  evaluateProfile,
  evaluateSampleApplicants,
  scoreAge,
  scoreWork,
} from './scoring';
import { createShareUrl, decodeShareHash, readProfileFromUrl } from './urlState';

describe('12 sample applicants (verified against F2026L01742 & Home Affairs)', () => {
  for (const sample of SAMPLE_APPLICANTS) {
    it(`#${sample.id} ${sample.name}: old=${sample.expectedOld}, new=${sample.expectedNew}`, () => {
      const profile: ApplicantProfile = {
        ...sample.profile,
        dob: dobForAgeOnDate(sample.age, '2027-07-01'),
        invitationDate: '2027-07-01',
      };
      const result = evaluateProfile(profile);
      expect(result.age).toBe(sample.age);
      expect(result.eligible).toBe(true);
      expect(result.oldTotal).toBe(sample.expectedOld);
      expect(result.newTotal).toBe(sample.expectedNew);
      expect(result.delta).toBe(sample.expectedNew - sample.expectedOld);
    });
  }
});

describe('age scoring and boundaries', () => {
  it('computes age accurately across birthday boundaries', () => {
    expect(computeAgeOnDate('1997-07-01', '2027-06-30')).toBe(29);
    expect(computeAgeOnDate('1997-07-01', '2027-07-01')).toBe(30);
    expect(computeAgeOnDate('1982-07-01', '2027-06-30')).toBe(44);
    expect(computeAgeOnDate('1982-07-01', '2027-07-01')).toBe(45);
  });

  it('matches every F2026L01742 age band transition', () => {
    expect(scoreAge(20)).toMatchObject({ eligible: true, oldPoints: 25, newPoints: 35 });
    expect(scoreAge(21)).toMatchObject({ eligible: true, oldPoints: 25, newPoints: 40 });
    expect(scoreAge(29)).toMatchObject({ eligible: true, oldPoints: 30, newPoints: 40 });
    expect(scoreAge(30)).toMatchObject({ eligible: true, oldPoints: 30, newPoints: 32 });
    expect(scoreAge(33)).toMatchObject({ eligible: true, oldPoints: 25, newPoints: 32 });
    expect(scoreAge(34)).toMatchObject({ eligible: true, oldPoints: 25, newPoints: 24 });
    expect(scoreAge(37)).toMatchObject({ eligible: true, oldPoints: 25, newPoints: 16 });
    expect(scoreAge(40)).toMatchObject({ eligible: true, oldPoints: 15, newPoints: 8 });
    expect(scoreAge(42)).toMatchObject({ eligible: true, oldPoints: 15, newPoints: 4 });
    expect(scoreAge(44)).toMatchObject({ eligible: true, oldPoints: 15, newPoints: 0 });
    expect(scoreAge(45)).toMatchObject({ eligible: false, oldPoints: 0, newPoints: 0 });
  });
});

describe('skilled employment rules', () => {
  it('enforces the 20-point combined cap under current law', () => {
    expect(scoreWork(96, 96, 1).oldPoints).toBe(20);
    expect(scoreWork(36, 60, 1).oldPoints).toBe(20);
    expect(scoreWork(12, 36, 1).oldPoints).toBe(10);
  });

  it('combines overseas and Australian months for the 24-month threshold under F2026L01742', () => {
    expect(scoreWork(12, 12, 1).newPoints).toBe(20);
    expect(scoreWork(12, 11, 1).newPoints).toBe(0);
    expect(scoreWork(0, 24, 2).newPoints).toBe(10);
    expect(scoreWork(60, 0, 3).newPoints).toBe(0);
  });
});

describe('pending items, stacking, and subclass rules', () => {
  it('keeps priority skills out of confirmed headline total and applies Part 6D.4 non-stacking by default', () => {
    const bachelorProfile: ApplicantProfile = {
      ...DEFAULT_PROFILE,
      education: 'bachelor_or_masters',
      prioritySkills: true,
      allowPriorityStacking: false,
    };
    const res = evaluateProfile(bachelorProfile);
    // Confirmed total unchanged; pending adds 50 - 20 = 30
    expect(res.pendingNewPoints).toBe(30);
    expect(res.newTotalWithPending).toBe(res.newTotal + 30);

    const phdNoStack = evaluateProfile({
      ...bachelorProfile,
      education: 'doctorate',
      allowPriorityStacking: false,
    });
    expect(phdNoStack.pendingNewPoints).toBe(0);

    const phdWithStack = evaluateProfile({
      ...bachelorProfile,
      education: 'doctorate',
      allowPriorityStacking: true,
    });
    expect(phdWithStack.pendingNewPoints).toBe(50);
  });

  it('restricts regional study to 190 and 491 from 1 July 2027', () => {
    const base = { ...DEFAULT_PROFILE, regionalStudy: true };
    const s189 = evaluateProfile({ ...base, subclass: '189' });
    const s190 = evaluateProfile({ ...base, subclass: '190' });
    const s491 = evaluateProfile({ ...base, subclass: '491' });

    const r189 = s189.lines.find((l) => l.id === 'regional_study')!;
    const r190 = s190.lines.find((l) => l.id === 'regional_study')!;
    const r491 = s491.lines.find((l) => l.id === 'regional_study')!;

    expect(r189.oldPoints).toBe(5);
    expect(r189.newPoints).toBe(0);
    expect(r190.newPoints).toBe(5);
    expect(r491.newPoints).toBe(5);
  });

  it('tracks state group as pending extension on 190 and 491', () => {
    const res190 = evaluateProfile({ ...DEFAULT_PROFILE, subclass: '190', stateGroup: 4 });
    expect(res190.pendingNewPoints).toBe(20);
    const nomLine = res190.lines.find((l) => l.id === 'nomination')!;
    expect(nomLine.oldPoints).toBe(5);
    expect(nomLine.newPoints).toBe(0);
    expect(nomLine.pendingNewPoints).toBe(20);
  });

  it('computes accurate confirmed ceilings per subclass', () => {
    expect(getConfirmedCeiling('189')).toEqual({ oldMax: 130, newMax: 180 });
    expect(getConfirmedCeiling('190')).toEqual({ oldMax: 135, newMax: 185 });
    expect(getConfirmedCeiling('491')).toEqual({ oldMax: 145, newMax: 185 });
  });
});

describe('levers and sample evaluation helpers', () => {
  it('sorts actionable levers by new-table gain descending', () => {
    const levers = computeScoreLevers(DEFAULT_PROFILE);
    expect(levers.length).toBeGreaterThan(0);
    for (let i = 1; i < levers.length; i += 1) {
      expect(levers[i - 1].newGain).toBeGreaterThanOrEqual(levers[i].newGain);
    }
    // For DEFAULT_PROFILE (proficient English, bachelor, 18m SL1), Doctorate (+30) > Superior English (+20) = 24m SL1 (+20)
    expect(levers[0].id).toBe('edu-phd');
    expect(levers[0].newGain).toBe(30);
  });

  it('returns empty levers for age 45+ ineligible profile', () => {
    const ineligible = { ...DEFAULT_PROFILE, dob: '1980-01-01' };
    expect(evaluateProfile(ineligible).eligible).toBe(false);
    expect(computeScoreLevers(ineligible)).toEqual([]);
  });

  it('evaluates all 12 sample applicants consistently', () => {
    const evaluated = evaluateSampleApplicants();
    expect(evaluated).toHaveLength(12);
    expect(evaluated[0].newTotal).toBe(175);
    expect(evaluated[11].newTotal).toBe(85);
  });

  it('models trade/diploma partner skills assessment under current law (6D111)', () => {
    const withSa = evaluateProfile({
      ...DEFAULT_PROFILE,
      partner: 'competent_only',
      partnerHasSkillsAssessment: true,
    });
    const withoutSa = evaluateProfile({
      ...DEFAULT_PROFILE,
      partner: 'competent_only',
      partnerHasSkillsAssessment: false,
    });
    const pWith = withSa.lines.find((l) => l.id === 'partner')!;
    const pWithout = withoutSa.lines.find((l) => l.id === 'partner')!;
    expect(pWith.oldPoints).toBe(10);
    expect(pWith.newPoints).toBe(0);
    expect(pWithout.oldPoints).toBe(5);
    expect(pWithout.newPoints).toBe(0);
  });

  it('evaluates all 7 representative preset profiles cleanly', () => {
    expect(PRESET_PROFILES).toHaveLength(7);
    const byId = new Map(
      PRESET_PROFILES.map((p) => [
        p.id,
        evaluateProfile({
          ...p.profile,
          dob: dobForAgeOnDate(p.age, '2027-07-01'),
          invitationDate: '2027-07-01',
        }),
      ]),
    );
    expect(byId.get('aus-grad')).toMatchObject({ oldTotal: 75, newTotal: 105 });
    expect(byId.get('phd-28')).toMatchObject({ oldTotal: 100, newTotal: 175 });
    expect(byId.get('mid-career')).toMatchObject({ oldTotal: 90, newTotal: 129 });
    expect(byId.get('offshore-family')).toMatchObject({ oldTotal: 85, newTotal: 106 });
    expect(byId.get('bonus-stacker')).toMatchObject({ oldTotal: 95, newTotal: 110 });
    expect(byId.get('trade-worker')).toMatchObject({ oldTotal: 75, newTotal: 87 });
    expect(byId.get('regional-491')).toMatchObject({
      oldTotal: 90,
      newTotal: 102,
      pendingNewPoints: 15,
    });
  });

  it('encodes and decodes hash-only share URLs without exposing query params or raw DOB', async () => {
    const url = await createShareUrl(DEFAULT_PROFILE, 'https://skilled-points.zhipe.ng/');
    expect(url).toMatch(/^https:\/\/skilled-points\.zhipe\.ng\/#pz?=/);
    expect(url).not.toContain('?');
    expect(url).not.toContain(DEFAULT_PROFILE.dob);
    const decoded = await decodeShareHash(url.slice(url.indexOf('#')));
    expect(decoded).toEqual(DEFAULT_PROFILE);

    const bonusStacker: ApplicantProfile = {
      ...PRESET_PROFILES.find((p) => p.id === 'bonus-stacker')!.profile,
      dob: '2001-01-15',
      invitationDate: '2027-07-01',
    };
    const bsUrl = await createShareUrl(bonusStacker, 'https://skilled-points.zhipe.ng/');
    expect(await decodeShareHash(bsUrl.slice(bsUrl.indexOf('#')))).toEqual(bonusStacker);

    const regional491: ApplicantProfile = {
      ...PRESET_PROFILES.find((p) => p.id === 'regional-491')!.profile,
      dob: '1995-05-01',
      invitationDate: '2027-07-01',
    };
    const r491Url = await createShareUrl(regional491, 'https://skilled-points.zhipe.ng/');
    expect(await decodeShareHash(r491Url.slice(r491Url.indexOf('#')))).toEqual(regional491);

    expect(await decodeShareHash('#pz=not-valid-base64!!!')).toBeNull();
    expect(readProfileFromUrl('?v=189&aw=0&en=superior')).toMatchObject({
      subclass: '189',
      australianWorkMonths: 0,
      english: 'superior',
    });
  });

  it('verifies all occupation peer pools, ceilings, auto-inference, and Priority 6D.4 simulation', () => {
    expect(getPeerCeiling('189', 'overall')).toMatchObject({ oldMax: 130, newMax: 180 });
    expect(getPeerCeiling('189', 'stem-phd')).toMatchObject({ oldMax: 130, newMax: 180 });
    expect(getPeerCeiling('189', 'degree-sl1')).toMatchObject({ oldMax: 115, newMax: 150 });
    expect(getPeerCeiling('189', 'tech-sl2')).toMatchObject({ oldMax: 110, newMax: 140 });
    expect(getPeerCeiling('189', 'trades-sl3')).toMatchObject({ oldMax: 105, newMax: 120 });

    expect(inferPeerPool(DEFAULT_PROFILE)).toBe('degree-sl1');
    expect(inferPeerPool({ ...DEFAULT_PROFILE, education: 'doctorate' })).toBe('stem-phd');
    expect(inferPeerPool({ ...DEFAULT_PROFILE, skillLevel: 2 })).toBe('tech-sl2');
    expect(inferPeerPool({ ...DEFAULT_PROFILE, skillLevel: 3, education: 'aus_trade' })).toBe('trades-sl3');

    for (const pool of PEER_POOLS) {
      const ceiling = getPeerCeiling('189', pool.id);
      const evaluated = evaluatePeerPool(pool.id);
      expect(evaluated).toHaveLength(pool.applicants.length);
      for (let i = 0; i < pool.applicants.length; i += 1) {
        expect(evaluated[i].oldTotal).toBe(pool.applicants[i].expectedOld);
        expect(evaluated[i].newTotal).toBe(pool.applicants[i].expectedNew);
        expect(evaluated[i].oldTotal).toBeLessThanOrEqual(ceiling.oldMax);
        expect(evaluated[i].newTotal).toBeLessThanOrEqual(ceiling.newMax);
      }
    }

    // Priority skills (6D41) replaces education under Part 6D.4: degree peers jump +30 while PhDs get +0
    const stemPriority = evaluatePeerPool('stem-phd', { simulatePrioritySkills: true });
    const freshPhd = stemPriority.find((a) => a.id === 'stem-phd-fresh')!;
    const midBach = stemPriority.find((a) => a.id === 'stem-mid-bach-5y')!;
    expect(freshPhd.newTotal).toBe(135);
    expect(midBach.newTotal).toBe(159);
  });
});
