import styled from 'styled-components';
import PageLayout from '../components/layout/PageLayout';
import GlassCard from '../components/ui/GlassCard';
import ListRow from '../components/ui/ListRow';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';
import { colors, space } from '../styles/tokens';

// "Help for testers" in the V7 look: one glass card per topic (open the app,
// create an account, install it on a phone, what works without an account,
// data export and deletion, privacy); links as row cards.
export default function HelpPage() {
  const { t } = useTranslation();

  return (
    <PageLayout>
      <PageTitle>{t('help.title')}</PageTitle>
      <PageSubtitle>{t('help.subtitle')}</PageSubtitle>
      <Intro>{t('help.intro')}</Intro>

      <Topic aria-labelledby="helpOpen">
        <h2 id="helpOpen">{t('help.open.title')}</h2>
        <p>{t('help.open.text')}</p>
      </Topic>
      <Topic aria-labelledby="helpAccount">
        <h2 id="helpAccount">{t('help.account.title')}</h2>
        <p>{t('help.account.text')}</p>
      </Topic>
      <Topic aria-labelledby="helpInstall">
        <h2 id="helpInstall">{t('help.install.title')}</h2>
        <Steps>
          <li>{t('help.install.iphone')}</li>
          <li>{t('help.install.android')}</li>
        </Steps>
        <p>{t('help.install.text')}</p>
      </Topic>
      <Topic aria-labelledby="helpGuest">
        <h2 id="helpGuest">{t('help.guest.title')}</h2>
        <p>{t('help.guest.text')}</p>
      </Topic>
      <Topic aria-labelledby="helpData">
        <h2 id="helpData">{t('help.data.title')}</h2>
        <p>{t('help.data.text')}</p>
      </Topic>
      <Topic aria-labelledby="helpPrivacy">
        <h2 id="helpPrivacy">{t('help.privacy.title')}</h2>
        <p>{t('help.privacy.text')}</p>
      </Topic>

      <Rows>
        <ListRow to={routes.settings} title={t('settings.title')} description={t('profile.settingsHint')} />
        <ListRow to={routes.account} title={t('account.title')} description={t('profile.accountHint')} />
        <ListRow to={routes.privacy} title={t('help.privacyLink')} description={t('help.privacyHint')} />
      </Rows>
      <Feedback>{t('help.feedback')}</Feedback>
    </PageLayout>
  );
}

const Intro = styled.p`
  color: ${colors.text};
`;

const Topic = styled(GlassCard)`
  gap: ${space.sm};
  h2 {
    font-size: 1rem;
  }
  p,
  li {
    color: ${colors.textMuted};
    font-size: 0.875rem;
  }
`;

const Steps = styled.ol`
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
  padding-left: ${space.lg};
`;

const Rows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Feedback = styled.p`
  color: ${colors.textMuted};
  font-size: 0.8125rem;
`;
