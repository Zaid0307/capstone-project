import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useTranslation } from '../../i18n/LanguageContext';
import { colors, fontSizes, fontWeights, radii, sizes, space } from '../../styles/tokens';
import { routes } from '../../routes';
import { ONBOARDING_DAYS, ONBOARDING_GOALS, ONBOARDING_SETTINGS, recommendTemplate } from '../../utils/onboarding';
import GlassCard from '../ui/GlassCard';
import ListRow from '../ui/ListRow';
import PrimaryAction from '../ui/PrimaryAction';

const localized = (text, language) => (text ? text[language] ?? text.en : '');

// First start (E101, V7 look): goal, days per week and place in three steps,
// then the template that fits best, created with one tap. "Skip" ends it; the
// page remembers that it was shown (onDone), so it appears only once.
// onCreate(template) creates the plan; onDone() is called on create and skip.
export default function Onboarding({ onCreate, onDone }) {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({ goal: null, days: null, setting: null });
  const step = answers.goal === null ? 1 : answers.days === null ? 2 : answers.setting === null ? 3 : 4;
  const headingRef = useRef(null);

  // Each new step gets the focus, so screen readers follow along.
  useEffect(() => {
    if (step > 1) headingRef.current?.focus();
  }, [step]);

  const back = () =>
    setAnswers(current =>
      step === 4
        ? { ...current, setting: null }
        : step === 3
          ? { ...current, days: null }
          : { ...current, goal: null }
    );

  const questions = {
    1: {
      key: 'goal',
      title: t('onboarding.goal.question'),
      options: ONBOARDING_GOALS.map(goal => ({ value: goal, label: t(`onboarding.goal.${goal}`) })),
    },
    2: {
      key: 'days',
      title: t('onboarding.days.question'),
      options: ONBOARDING_DAYS.map(count => ({
        value: count,
        label: t(count === ONBOARDING_DAYS.at(-1) ? 'onboarding.days.optionMore' : 'onboarding.days.option', { count }),
      })),
    },
    3: {
      key: 'setting',
      title: t('onboarding.setting.question'),
      options: ONBOARDING_SETTINGS.map(setting => ({
        value: setting,
        label: t(`onboarding.setting.${setting}`),
        description: t(`onboarding.setting.${setting}Text`),
      })),
    },
  };

  const template = step === 4 ? recommendTemplate(answers) : null;
  const question = questions[step];

  return (
    <Card aria-labelledby="onboardingTitle">
      <div>
        <Title id="onboardingTitle">{t('onboarding.title')}</Title>
        <Muted>{t('onboarding.text')}</Muted>
      </div>

      {question && (
        <Step role="group" aria-labelledby="onboardingQuestion">
          <Muted>{t('onboarding.step', { step })}</Muted>
          <Question id="onboardingQuestion" ref={headingRef} tabIndex={-1}>
            {question.title}
          </Question>
          <Options>
            {question.options.map(option => (
              <li key={option.value}>
                <ListRow
                  title={option.label}
                  description={option.description}
                  onClick={() => setAnswers(current => ({ ...current, [question.key]: option.value }))}
                />
              </li>
            ))}
          </Options>
        </Step>
      )}

      {template && (
        <Step aria-labelledby="onboardingResult">
          <Muted>{t('onboarding.result.title')}</Muted>
          <Question id="onboardingResult" ref={headingRef} tabIndex={-1}>
            {localized(template.name, language)}
          </Question>
          <Muted>
            {t('onboarding.result.meta', {
              days: template.weeklyTrainingDays,
              setting: t(`onboarding.setting.${template.setting}`),
            })}
          </Muted>
          <p>{localized(template.description, language)}</p>
          <PrimaryAction
            type="button"
            onClick={() => {
              onCreate(template);
              onDone();
            }}
          >
            {t('onboarding.result.create')}
          </PrimaryAction>
          <ListRow
            title={t('onboarding.result.other')}
            description={t('onboarding.result.otherText')}
            onClick={() => {
              onDone();
              navigate(routes.newPlan);
            }}
          />
        </Step>
      )}

      <Footer>
        {step > 1 ? (
          <TextButton type="button" onClick={back}>
            {t('onboarding.back')}
          </TextButton>
        ) : (
          <span />
        )}
        <TextButton type="button" onClick={onDone}>
          {t('onboarding.skip')}
        </TextButton>
      </Footer>
    </Card>
  );
}

const Card = styled(GlassCard)`
  gap: ${space.lg};
`;

const Title = styled.h2`
  font-size: 1.5625rem;
  font-weight: ${fontWeights.bold};
  line-height: 1.3;
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: 0.8125rem;
`;

const Step = styled.section`
  display: grid;
  gap: ${space.sm};
`;

const Question = styled.h3`
  font-size: ${fontSizes.section};
  font-weight: ${fontWeights.bold};
  &:focus {
    outline: none;
  }
  &:focus-visible {
    outline: 2px solid ${colors.focus};
    outline-offset: 2px;
    border-radius: ${radii.small};
  }
`;

const Options = styled.ul`
  display: grid;
  gap: ${space.md};
  margin-top: ${space.xs};
  list-style: none;
`;

const Footer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const TextButton = styled.button`
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border: 0;
  background: transparent;
  color: ${colors.link};
  font-weight: ${fontWeights.medium};
`;
