import { useEffect, useState } from 'react';
import styled from 'styled-components';
import {
  BiAdjust,
  BiBody,
  BiColorFill,
  BiDumbbell,
  BiGlobe,
  BiHelpCircle,
  BiShield,
  BiSlider,
  BiTrendingUp,
  BiUser,
} from 'react-icons/bi';
import PageLayout from '../components/layout/PageLayout';
import Button from '../components/ui/Button';
import GlassRow from '../components/ui/GlassRow';
import InfoHint from '../components/ui/InfoHint';
import PrimaryAction from '../components/ui/PrimaryAction';
import PageTitle from '../components/ui/PageTitle';
import ScreenReaderOnly from '../components/ui/ScreenReaderOnly';
import SettingRow from '../components/ui/SettingRow';
import Avatar from '../components/ui/Avatar';
import { ChipChoice, ChipFieldset } from '../components/ui/chipChoice';
import { clearTrainingData } from '../utils/dataExport';
import ExportDataButton from '../storage/ExportDataButton';
import { AccentChoice, ThemeChoice, useAccentName } from '../styles/AppearanceSettings';
import useAppearance from '../styles/useAppearance';
import AvatarSettings from '../storage/AvatarSettings';
import useAvatar from '../storage/useAvatar';
import { Link, useLocation } from 'react-router-dom';
import { routes } from '../routes';
import { useAuth } from '../auth/AuthContext';
import useFigure, { FIGURES } from '../hooks/useFigure';
import useProgressStyle, { PROGRESS_STYLES } from '../hooks/useProgressStyle';
import { colors, radii, space } from '../styles/tokens';
import TrainingEquipmentSettings from '../components/exercises/TrainingEquipmentSettings';
import useTrainingEquipment from '../components/exercises/useTrainingEquipment';
import TrainingAlertSettings from '../components/workout/TrainingAlertSettings';
import { LANGUAGES } from '../i18n/translations';
import { useTranslation } from '../i18n/LanguageContext';
import { staggerChildren } from '../styles/motion';

// Settings in V10: one glass row per setting (icon, short word, current value);
// a tap opens the choice below as chips, color plates or a small panel. Long
// explanations sit behind an info plate. Language, figure (male/female), the
// training settings, the user's data and the appearance (theme and accent).
// onDataCleared runs after the training data was deleted (the app reloads it).
// The profile menu links to a row, e.g. /settings#appearance.
const HASH_ROWS = {
  appearance: 'theme',
  training: 'training',
  data: 'data',
  profile: 'profile',
};

export default function SettingsPage({ onDataCleared = () => window.location.assign('/') }) {
  const { t, language, setLanguage } = useTranslation();
  const [figure, setFigure] = useFigure();
  const [progressStyle, setProgressStyle] = useProgressStyle();
  const [isConfirming, setIsConfirming] = useState(false);
  const { user } = useAuth();
  const { hash } = useLocation();
  const { theme } = useAppearance();
  const accent = useAccentName();
  const [equipment] = useTrainingEquipment();
  const { avatar } = useAvatar();
  const [openRow, setOpenRow] = useState(HASH_ROWS[hash.slice(1)] ?? null);

  // A link to a row opens it (state follows the hash while rendering).
  const [seenHash, setSeenHash] = useState(hash);
  if (hash !== seenHash) {
    setSeenHash(hash);
    if (HASH_ROWS[hash.slice(1)]) setOpenRow(HASH_ROWS[hash.slice(1)]);
  }
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView?.({ block: 'start' });
  }, [hash]);

  const rowProps = (name, id) => ({
    id,
    open: openRow === name,
    onToggle: () => setOpenRow(openRow === name ? null : name),
  });
  const themeName = t(`appearance.themes.${theme}`);
  const languageName = t(`settings.languages.${language}`);
  const figureName = t(`settings.figures.${figure}`);
  const placeName = equipment?.place ? t(`trainingEquipment.places.${equipment.place}`) : null;

  return (
    <PageLayout>
      <PageTitle>{t('settings.title')}</PageTitle>

      <Rows>
        <SettingRow
          {...rowProps('theme', 'appearance')}
          icon={<BiAdjust aria-hidden="true" />}
          label={t('settings.row.theme')}
          value={themeName}
          valueLabel={themeName}
        >
          <ThemeChoice />
        </SettingRow>

        <SettingRow
          {...rowProps('accent')}
          icon={<BiColorFill aria-hidden="true" />}
          label={t('settings.row.accent')}
          value={<Dot style={{ backgroundColor: accent.color }} />}
          valueLabel={accent.name}
        >
          <AccentChoice />
        </SettingRow>

        <SettingRow
          {...rowProps('progress')}
          icon={<BiTrendingUp aria-hidden="true" />}
          label={t('settings.row.progress')}
          value={t(`settings.progress.${progressStyle}`)}
          valueLabel={t(`settings.progress.${progressStyle}`)}
        >
          <ChipFieldset>
            <ScreenReaderOnly as="legend">{t('settings.row.progress')}</ScreenReaderOnly>
            {PROGRESS_STYLES.map(value => (
              <ChipChoice key={value}>
                <input
                  type="radio"
                  name="progressStyle"
                  value={value}
                  checked={progressStyle === value}
                  onChange={() => setProgressStyle(value)}
                />
                <span>{t(`settings.progress.${value}`)}</span>
              </ChipChoice>
            ))}
          </ChipFieldset>
        </SettingRow>

        <SettingRow
          {...rowProps('language')}
          icon={<BiGlobe aria-hidden="true" />}
          label={t('settings.language')}
          value={languageName}
          valueLabel={languageName}
        >
          <ChipFieldset>
            <ScreenReaderOnly as="legend">{t('settings.language')}</ScreenReaderOnly>
            {LANGUAGES.map(code => (
              <ChipChoice key={code}>
                <input
                  type="radio"
                  name="language"
                  value={code}
                  checked={language === code}
                  onChange={() => setLanguage(code)}
                />
                <span lang={code}>{t(`settings.languages.${code}`)}</span>
              </ChipChoice>
            ))}
          </ChipFieldset>
        </SettingRow>

        <SettingRow
          {...rowProps('figure')}
          icon={<BiBody aria-hidden="true" />}
          label={t('settings.figure')}
          value={figureName}
          valueLabel={figureName}
        >
          <ChipFieldset>
            <ScreenReaderOnly as="legend">{t('settings.figure')}</ScreenReaderOnly>
            {FIGURES.map(value => (
              <ChipChoice key={value}>
                <input
                  type="radio"
                  name="figure"
                  value={value}
                  checked={figure === value}
                  onChange={() => setFigure(value)}
                />
                <span>{t(`settings.figures.${value}`)}</span>
              </ChipChoice>
            ))}
          </ChipFieldset>
          <InfoHint>{t('settings.figureHint')}</InfoHint>
        </SettingRow>

        <SettingRow
          {...rowProps('training', 'training')}
          icon={<BiDumbbell aria-hidden="true" />}
          label={t('trainingEquipment.title')}
          value={placeName}
          valueLabel={placeName ?? t('settings.row.none')}
        >
          <TrainingEquipmentSettings />
          <TrainingAlertSettings />
        </SettingRow>

        <SettingRow
          {...rowProps('profile', 'profile')}
          icon={<BiUser aria-hidden="true" />}
          label={t('avatar.title')}
          value={avatar ? <Avatar src={avatar} email={user?.email} size="32px" /> : null}
        >
          <AvatarSettings />
        </SettingRow>

        <SettingRow
          {...rowProps('data', 'data')}
          icon={<BiSlider aria-hidden="true" />}
          label={t('settings.data.title')}
        >
          <InfoHint>{t(user ? 'account.dataTextSignedIn' : 'settings.data.text')}</InfoHint>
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
        </SettingRow>
      </Rows>

      <Rows>
        <PrimaryAction as={Link} to={routes.account}>
          {t('settingsPage.openAccount')}
        </PrimaryAction>
        <GlassRow as={Link} to={routes.privacy}>
          <BiShield aria-hidden="true" />
          {t('privacy.title')}
        </GlassRow>
        <GlassRow as={Link} to={routes.help}>
          <BiHelpCircle aria-hidden="true" />
          {t('help.title')}
        </GlassRow>
      </Rows>
    </PageLayout>
  );
}

const Rows = styled.div`
  display: grid;
  gap: ${space.md};
  ${staggerChildren('> *')}
`;

const Dot = styled.span`
  width: 1.5rem;
  height: 1.5rem;
  border: 2px solid ${colors.glassEdge};
  border-radius: 50%;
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
