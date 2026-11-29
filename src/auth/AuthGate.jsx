import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useLocalStorage } from 'usehooks-ts';
import { useAuth } from './AuthContext';
import { SignInForms } from '../pages/AccountPage';
import ListRow from '../components/ui/ListRow';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';
import { colors, fontSizes, radii, sizes, space } from '../styles/tokens';

export const GUEST_KEY = 'continueWithoutAccount';

// With a backend, the app starts with signing in. On top there is the way to
// continue without an account; that choice is remembered on this device
// and can be changed later in the settings. The privacy notice stays reachable.
export default function AuthGate({ children }) {
  const { t } = useTranslation();
  const auth = useAuth();
  const { pathname } = useLocation();
  const [isGuest, setIsGuest] = useLocalStorage(GUEST_KEY, false);

  if (!auth.isConfigured || auth.user || isGuest || pathname === routes.privacy) return children;

  // V7 "Konto": title and greeting, "Continue without an account" on top as a
  // row card, then the fields as cards and the privacy notice.
  return (
    <Screen>
      <Main>
        <PageTitle>{t('account.title')}</PageTitle>
        <Greeting>{t('account.welcome')}</Greeting>
        <ListRow
          onClick={() => setIsGuest(true)}
          title={t('account.continueWithout')}
          description={t('account.continueWithoutHint')}
        />
        <SignInForms auth={auth} />
        <TestNote>{t('account.testVersion')}</TestNote>
        <PrivacyLink to={routes.privacy}>{t('privacy.title')}</PrivacyLink>
      </Main>
    </Screen>
  );
}

const Screen = styled.div`
  min-height: 100vh;
  padding: ${space.xl} ${space.lg} ${space.xxl};
  background-color: ${colors.background};
`;

const Main = styled.main`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 40rem;
  margin: 0 auto;
`;

// The greeting sits close below the title (the column gap is smaller here).
const Greeting = styled(PageSubtitle)`
  margin-top: -8px;
  margin-bottom: ${space.md};
`;

const TestNote = styled.p`
  padding: ${space.lg};
  border: 1px solid ${colors.line};
  border-radius: ${radii.large};
  background-color: ${colors.surface};
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;

const PrivacyLink = styled(Link)`
  align-self: center;
  display: inline-flex;
  align-items: center;
  min-height: ${sizes.touchTarget};
  color: ${colors.link};
`;
