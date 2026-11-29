import { PLAN_TEMPLATES, templateCategory } from '../data/planTemplates';

// First start (E101): three questions and the template that fits best.
export const ONBOARDING_GOALS = ['hypertrophy', 'strength', 'general_fitness', 'mobility', 'boxing'];
export const ONBOARDING_DAYS = [2, 3, 4, 5];
export const ONBOARDING_SETTINGS = ['gym', 'home', 'mixed'];

// Template goals that count for an answer, e.g. Pilates and flexibility for mobility.
const GOAL_MATCHES = {
  hypertrophy: ['hypertrophy', 'glutes'],
  strength: ['strength'],
  general_fitness: ['general_fitness', 'conditioning', 'time_efficient'],
  mobility: ['mobility', 'flexibility', 'pilates'],
  boxing: ['boxing'],
};

// Points for how well a template fits: the goal counts most, then the place and
// the days per week; for a first plan, easier levels are preferred.
export function templateScore(template, { goal, days, setting }) {
  let score = 0;
  const goals = template.goals ?? [];
  if (goals.some(item => GOAL_MATCHES[goal]?.includes(item))) score += 6;
  if (goals[0] && GOAL_MATCHES[goal]?.includes(goals[0])) score += 1;
  if (template.setting === setting) score += 3;
  else if (template.setting === 'mixed' || setting === 'mixed') score += 1;
  score -= Math.abs((template.weeklyTrainingDays ?? days) - days) * 1.5;
  if (['beginner', 'beginner_intermediate', 'all_levels'].includes(template.level)) score += 1;
  if (template.level === 'advanced') score -= 2;
  return score;
}

// The best template for the answers (ties: the first one in the catalogue).
// Themed templates (anime) are left out of the suggestion.
export function recommendTemplate(answers, templates = PLAN_TEMPLATES) {
  let best = null;
  let bestScore = -Infinity;
  for (const template of templates) {
    if (templateCategory(template) === 'anime') continue;
    const score = templateScore(template, answers);
    if (score > bestScore) {
      best = template;
      bestScore = score;
    }
  }
  return best;
}
