import { useEffect, useState } from 'react';
import styled from 'styled-components';
import PageLayout from '../components/layout/PageLayout';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import PrimaryAction from '../components/ui/PrimaryAction';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { clearTrainingData } from '../utils/dataExport';
import ExportDataButton from '../storage/ExportDataButton';
import AppearanceSettings from '../styles/AppearanceSettings';
import AvatarSettings from '../storage/AvatarSettings';
import { Link, useLocation } from 'react-router-dom';
import { routes } from '../routes';
import { useAuth } from '../auth/AuthContext';
import useFigure, { FIGURES } from '../hooks/useFigure';
import { colors, fontSizes, fontWeights, radii, sizes, space } from '../styles/tokens';
import ListRow from '../components/ui/ListRow';
import TrainingEquipmentSettings from '../components/exercises/TrainingEquipmentSettings';
import TrainingAlertSettings from '../components/workout/TrainingAlertSettings';
import { BottomActions, selectedChip } from '../components/planEditor/v5Styles';
import { LANGUAGES } from '../i18n/translations';
import { useTranslation } from '../i18n/LanguageContext';

// Settings in the look of Figma V7 (18-486): appearance, training figure,
// language, training data and profile as glass cards; at the bottom "Open
// account" and rows to privacy and help. Language, figure (male/female), the
// user's data and the appearance (theme and accent).
// onDataCleared runs after the training data was deleted (the app reloads it).
export default function SettingsPage({ onDataCleared = () => window.location.assign('/') }) {
  const { t, language, setLanguage } = useTranslation();
  const [figure, setFigure] = useFigure();
  const [isConfirming, setIsConfirming] = useState(false);
  const { user } = useAuth();
  const { hash } = useLocation();

  // The profile menu links to a section, e.g. /settings#appearance.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView?.({ block: 'start' });
  }, [hash]);

  return (
    <PageLayout>
      <PageTitle>{t('settings.title')}</PageTitle>
      <PageSubtitle>{t('settingsPage.subtitle')}</PageSubtitle>

      <GlassCard id="appearance" aria-labelledby="appearanceTitle">
        <Legend as="h2" id="appearanceTitle">
          {t('appearance.title')}
        </Legend>
        <AppearanceSettings />
      </GlassCard>

      <GlassCard>
        <Fieldset>
          <Legend>{t('settings.language')}</Legend>
          <Choices>
            {LANGUAGES.map(code => (
              <Choice key={code}>
                <input
                  type="radio"
                  name="language"
                  value={code}
                  checked={language === code}
                  onChange={() => setLanguage(code)}
                />
                <span lang={code}>{t(`settings.languages.${code}`)}</span>
              </Choice>
            ))}
          </Choices>
        </Fieldset>
      </GlassCard>

      <GlassCard>
        <Fieldset aria-describedby="figureHint">
          <Legend>{t('settings.figure')}</Legend>
          <Choices>
            {FIGURES.map(value => (
              <Choice key={value}>
                <input
                  type="radio"
                  name="figure"
                  value={value}
                  checked={figure === value}
                  onChange={() => setFigure(value)}
                />
                <span>{t(`settings.figures.${value}`)}</span>
              </Choice>
            ))}
          </Choices>
          <Muted id="figureHint">{t('settings.figureHint')}</Muted>
        </Fieldset>
      </GlassCard>

      <GlassCard id="training" aria-labelledby="trainingTitle">
        <Legend as="h2" id="trainingTitle">
          {t('trainingEquipment.title')}
        </Legend>
        <TrainingEquipmentSettings />
        <TrainingAlertSettings />
      </GlassCard>

      <GlassCard id="data" aria-labelledby="dataTitle">
        <Legend as="h2" id="dataTitle">
          {t('settings.data.title')}
        </Legend>
        <Muted>{t(user ? 'account.dataTextSignedIn' : 'settings.data.text')}</Muted>
        <Actions>
          <ExportDataButton />
          {!isConfirming && (
            <Button $variant="secondary" onClick={() => setIsConfirming(true)}>
              {t('settings.data.delete')}
            </Button>
          )}
        </Actions>
        {isConfirming && (
          <Confirm role="alertdialog" aria-labelledby="deleteTitle" aria-describedby="deleteText">
            <p id="deleteTitle">
              <strong>{t('settings.data.confirmTitle')}</strong>
            </p>
            <p id="deleteText">{t('settings.data.confirmText')}</p>
            <Actions>
              <Button
                onClick={() => {
                  clearTrainingData();
                  onDataCleared();
                }}
              >
                {t('settings.data.confirmDelete')}
              </Button>
              <Button $variant="secondary" onClick={() => setIsConfirming(false)}>
                {t('settings.data.keep')}
              </Button>
            </Actions>
          </Confirm>
        )}
      </GlassCard>

      <GlassCard id="profile" aria-labelledby="avatarTitle">
        <Legend as="h2" id="avatarTitle">
          {t('avatar.title')}
        </Legend>
        <AvatarSettings />
      </GlassCard>

      <BottomActions>
        <PrimaryAction as={Link} to={routes.account}>
          {t('settingsPage.openAccount')}
        </PrimaryAction>
        <ListRow to={routes.privacy} title={t('privacy.title')} description={t('settingsPage.privacyText')} />
        <ListRow to={routes.help} title={t('help.title')} description={t('settingsPage.helpText')} />
      </BottomActions>
    </PageLayout>
  );
}

const Fieldset = styled.fieldset`
  display: flex;
  flex-direction: column;
  gap: ${space.sm};
  min-width: 0;
  border: none;
`;

const Legend = styled.legend`
  margin-bottom: ${space.sm};
  font-size: ${fontSizes.lead};
  font-weight: ${fontWeights.bold};
`;

const Choices = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr));
  gap: ${space.sm};
`;

const Choice = styled.label`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border: 1px solid ${colors.line};
  border-radius: ${radii.small};
  background-color: ${colors.glass};
  cursor: pointer;
  input {
    width: 1.25rem;
    height: 1.25rem;
    accent-color: ${colors.primary};
  }
  &:has(input:checked) {
    ${selectedChip}
  }
`;


const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
`;

const Confirm = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.sm};
  padding: ${space.md};
  border: 2px solid ${colors.error};
  border-radius: ${radii.small};
  background-color: ${colors.errorSurface};
`;
