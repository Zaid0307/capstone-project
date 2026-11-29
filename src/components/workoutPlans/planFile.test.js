import { PLAN_FILE_FORMAT, parsePlanFile, planFileData, planFileName } from './planFile';
import { PLAN_TEMPLATES, templateToPlan } from '../../data/planTemplates';
import { planProblems } from '../../utils/workoutPlan';

const template = templateToPlan(PLAN_TEMPLATES[0], 'de');
const source = { ...template, id: 'own-1', nameOfWorkout: 'Mein Plan Ä/B', archived: true, isActive: true };
const fileOf = data => JSON.stringify(data);

describe('plan file (E130)', () => {
  it('names the file after the plan', () => {
    expect(planFileName(source)).toBe('getfit-plan-mein-plan-a-b.json');
    expect(planFileName({ nameOfWorkout: '!!!' })).toBe('getfit-plan-plan.json');
  });

  it('writes the plan without archive or active state', () => {
    const data = planFileData(source, '2026-11-28T10:00:00.000Z');
    expect(data).toMatchObject({ format: PLAN_FILE_FORMAT, version: 1, exportedAt: '2026-11-28T10:00:00.000Z' });
    expect(data.plan.archived).toBeUndefined();
    expect(data.plan.isActive).toBeUndefined();
  });

  it('reads an exported file back as a valid plan with new ids', () => {
    const { plan, error } = parsePlanFile(fileOf(planFileData(source)));
    expect(error).toBeUndefined();
    expect(planProblems(plan)).toEqual([]);
    expect(plan.nameOfWorkout).toBe(source.nameOfWorkout);
    expect(plan.id).not.toBe(source.id);
    expect(plan.days).toHaveLength(source.days.length);
    expect(plan.days[0].entries.map(entry => entry.exerciseId)).toEqual(source.days[0].entries.map(entry => entry.exerciseId));
    expect(plan.days[0].entries[0].id).not.toBe(source.days[0].entries[0].id);
  });

  it('drops unknown fields and unknown exercise ids', () => {
    const data = planFileData(source);
    data.plan.evil = '<script>';
    data.plan.days[0].entries[0] = { ...data.plan.days[0].entries[0], exerciseId: 'no_such_exercise', exercise: 'Eigene Übung', hack: 1 };
    const { plan } = parsePlanFile(fileOf(data));
    expect(plan.evil).toBeUndefined();
    expect(plan.days[0].entries[0]).toMatchObject({ exerciseId: null, exercise: 'Eigene Übung' });
    expect(plan.days[0].entries[0].hack).toBeUndefined();
  });

  it('rejects files that are no plan files', () => {
    expect(parsePlanFile('not json')).toEqual({ error: 'notJson' });
    expect(parsePlanFile(fileOf({ hello: 1 }))).toEqual({ error: 'notPlanFile' });
    expect(parsePlanFile(fileOf({ format: PLAN_FILE_FORMAT, version: 99, plan: {} }))).toEqual({ error: 'newerVersion' });
    expect(parsePlanFile('x'.repeat(500_001))).toEqual({ error: 'tooLarge' });
  });

  it('rejects broken plans', () => {
    const broken = planFileData(source);
    broken.plan.days[0].entries[0].sets[0].dose = { unit: 'repetitions', min: 'viele' };
    expect(parsePlanFile(fileOf(broken))).toEqual({ error: 'invalid' });
    const noName = planFileData(source);
    noName.plan.nameOfWorkout = '';
    expect(parsePlanFile(fileOf(noName))).toEqual({ error: 'invalid' });
    const tooMany = planFileData(source);
    tooMany.plan.days = Array.from({ length: 15 }, () => tooMany.plan.days[0]);
    expect(parsePlanFile(fileOf(tooMany))).toEqual({ error: 'invalid' });
    expect(parsePlanFile(fileOf({ format: PLAN_FILE_FORMAT, version: 1, plan: [] }))).toEqual({ error: 'invalid' });
  });
});
