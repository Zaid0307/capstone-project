import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useLocalStorage } from 'usehooks-ts';
import { useAuth } from './AuthContext';
import { SignInForms } from '../pages/AccountPage';
import { BiRightArrowAlt, BiRun, BiShield } from 'react-icons/bi';
import GlassRow from '../components/ui/GlassRow';
import ScreenReaderOnly from '../components/ui/ScreenReaderOnly';
import { PageSubtitle } from '../components/ui/PageTitle';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';
import { colors, fontSizes, fonts, fontWeights, radii, sizes, space } from '../styles/tokens';
import { glassSurface, pressable, sheen } from '../components/ui/glass';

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
        <Brand>
          <span aria-hidden="true">{t('account.brand')}</span>
          <ScreenReaderOnly>{t('account.title')}</ScreenReaderOnly>
        </Brand>
        <Greeting>{t('account.welcome')}</Greeting>
        <GlassRow onClick={() => setIsGuest(true)} aria-describedby="guestHint">
          <BiRun aria-hidden="true" />
          <Grow>{t('account.continueWithout')}</Grow>
          <BiRightArrowAlt aria-hidden="true" />
        </GlassRow>
        <ScreenReaderOnly id="guestHint">{t('account.continueWithoutHint')}</ScreenReaderOnly>
        <SignInForms auth={auth} />
        <TestNote>{t('account.testVersion')}</TestNote>
        <PrivacyLink to={routes.privacy}>
          <BiShield aria-hidden="true" />
          {t('privacy.title')}
        </PrivacyLink>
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
  margin-top: -4px;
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

// Always visible: the privacy notice as a small glass pill.
const PrivacyLink = styled(Link)`
  align-self: center;
  display: inline-flex;
  align-items: center;
  gap: ${space.sm};
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.lg};
  border-radius: ${radii.pill};
  color: ${colors.text};
  font-size: ${fontSizes.caption};
  text-decoration: none;
  ${glassSurface}
  ${sheen()}
  ${pressable}
  svg {
    position: relative;
    z-index: 1;
    color: ${colors.accent};
    font-size: 1.25rem;
  }
`;

const Grow = styled.span`
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
`;

// The brand as a big display title (the page heading is "Account" for screen readers).
const Brand = styled.h1`
  font-family: ${fonts.heading};
  font-size: 4.5rem;
  font-weight: ${fontWeights.display};
  letter-spacing: 0.02em;
  line-height: 1;
  text-transform: uppercase;
  span {
    color: ${colors.text};
  }
`;
