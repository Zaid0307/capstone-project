import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PlanFileImport from './PlanFileImport';
import { planFileData } from './planFile';
import { PLAN_TEMPLATES, templateToPlan } from '../../data/planTemplates';
import { LanguageProvider } from '../../i18n/LanguageContext';

const templatePlan = templateToPlan(PLAN_TEMPLATES[0], 'de');

function setup() {
  const onImport = vi.fn();
  const { container } = render(
    <LanguageProvider>
      <PlanFileImport onImport={onImport} />
    </LanguageProvider>
  );
  return { onImport, input: container.querySelector('input[type="file"]') };
}

const file = (content, name = 'plan.json') => new File([content], name, { type: 'application/json' });

describe('PlanFileImport (E130)', () => {
  it('adds the plan from a valid file and says so', async () => {
    const { onImport, input } = setup();
    expect(screen.getByRole('button', { name: /file|datei/i })).toBeInTheDocument();
    await userEvent.upload(input, file(JSON.stringify(planFileData(templatePlan))));
    expect(onImport).toHaveBeenCalledTimes(1);
    expect(onImport.mock.calls[0][0].nameOfWorkout).toBe(templatePlan.nameOfWorkout);
    expect(await screen.findByRole('status')).toHaveTextContent(templatePlan.nameOfWorkout);
  });

  it('shows an error for a wrong file and adds nothing', async () => {
    const { onImport, input } = setup();
    await userEvent.upload(input, file('{"hello":1}'));
    expect(onImport).not.toHaveBeenCalled();
    expect(await screen.findByRole('alert')).not.toBeEmptyDOMElement();
  });
});
