import { ONBOARDING_DAYS, ONBOARDING_GOALS, ONBOARDING_SETTINGS, recommendTemplate } from './onboarding';

describe('recommendTemplate', () => {
  it('suggests the full-body plan for building muscle in the gym three times a week', () => {
    expect(recommendTemplate({ goal: 'hypertrophy', days: 3, setting: 'gym' }).id).toBe('hypertrophy_fullbody_3');
  });

  it('follows the place and the days', () => {
    expect(recommendTemplate({ goal: 'general_fitness', days: 3, setting: 'home' }).setting).not.toBe('gym');
    const four = recommendTemplate({ goal: 'hypertrophy', days: 4, setting: 'gym' });
    expect(four.weeklyTrainingDays).toBe(4);
    expect(four.level).not.toBe('advanced');
  });

  it('finds a mobility and a boxing plan', () => {
    expect(recommendTemplate({ goal: 'mobility', days: 3, setting: 'home' }).goals).toEqual(
      expect.arrayContaining([expect.stringMatching(/mobility|pilates|flexibility/)])
    );
    expect(recommendTemplate({ goal: 'boxing', days: 3, setting: 'home' }).goals).toContain('boxing');
  });

  it('always has a suggestion', () => {
    for (const goal of ONBOARDING_GOALS) {
      for (const days of ONBOARDING_DAYS) {
        for (const setting of ONBOARDING_SETTINGS) {
          expect(recommendTemplate({ goal, days, setting })).not.toBeNull();
        }
      }
    }
  });
});
