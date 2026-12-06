import styled from 'styled-components';
import { NavLink } from 'react-router-dom';
import { BiBarChartAlt2, BiCalendar, BiDumbbell, BiHomeAlt, BiListUl, BiUserCircle } from 'react-icons/bi';
import {
  colors,
  desktopQuery,
  fontWeights,
  shadows,
  sizes,
  space,
} from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { routes } from '../../routes';
import { useIsGuest } from '../../auth/useAccess';
import AppIcon from '../ui/AppIcon';
import { glassSurface, pressable, primaryGlassSurface, sheen } from '../ui/glass';
import { duration, easing, selectBounce } from '../../styles/motion';

// Bottom navigation with five areas; language and figure are in the settings.
// From 1024px on it is a sidebar (217px) with the name and one tile per area,
// as in the Figma desktop screen.
// Without an account only plans, exercises and the sign-in are shown.
// NavLink marks the current page with aria-current="page".
export default function Navigation() {
  const { t } = useTranslation();
  const isGuest = useIsGuest();

  if (isGuest) {
    return (
      <Nav aria-label={t('nav.label')}>
        <Brand>GetFit</Brand>
        <NavItem to={routes.plans} aria-label={t('nav.plans')}>
          <AppIcon id="navigation/plans" fallback={<BiListUl aria-hidden="true" />} />
          <span>{t('nav.plans')}</span>
        </NavItem>
        <NavItem to={routes.exercises} aria-label={t('nav.exercises')}>
          <AppIcon id="navigation/exercises" fallback={<BiDumbbell aria-hidden="true" />} />
          <span>{t('nav.exercises')}</span>
        </NavItem>
        <NavItem to={routes.account} aria-label={t('account.navSignIn')}>
          <BiUserCircle aria-hidden="true" />
          <span>{t('account.navSignIn')}</span>
        </NavItem>
      </Nav>
    );
  }

  return (
    <Nav aria-label={t('nav.label')}>
      <Brand>GetFit</Brand>
      <NavItem to={routes.today} aria-label={t('nav.today')}>
        <AppIcon id="navigation/today" fallback={<BiHomeAlt aria-hidden="true" />} />
        <span>{t('nav.today')}</span>
      </NavItem>
      <NavItem to={routes.calendar} aria-label={t('nav.calendar')}>
        <AppIcon id="navigation/calendar" fallback={<BiCalendar aria-hidden="true" />} />
        <span>{t('nav.calendar')}</span>
      </NavItem>
      <NavItem to={routes.plans} aria-label={t('nav.plans')}>
        <AppIcon id="navigation/plans" fallback={<BiListUl aria-hidden="true" />} />
        <span>{t('nav.plans')}</span>
      </NavItem>
      <NavItem to={routes.analysis} aria-label={t('nav.analysis')}>
        <AppIcon id="navigation/analysis" fallback={<BiBarChartAlt2 aria-hidden="true" />} />
        <span>{t('nav.analysis')}</span>
      </NavItem>
      <NavItem to={routes.exercises} aria-label={t('nav.exercises')}>
        <AppIcon id="navigation/exercises" fallback={<BiDumbbell aria-hidden="true" />} />
        <span>{t('nav.exercises')}</span>
      </NavItem>
    </Nav>
  );
}

// Floating glass bar (V10): glass with blur, radius 26, 70px high,
// 14px from the sides, 16px above the bottom; inactive items are icon-only. Desktop: a floating glass sidebar.
const Nav = styled.nav`
  position: fixed;
  right: ${sizes.navigationInset};
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  left: ${sizes.navigationInset};
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: ${space.xs};
  max-width: 560px;
  min-height: 70px;
  margin: 0 auto;
  padding: 0 ${space.sm};
  border-radius: 26px;
  ${glassSurface}
  box-shadow: ${colors.shadowGlass}, ${shadows.navigation};

  @media ${desktopQuery} {
    top: ${space.lg};
    right: auto;
    bottom: auto;
    left: ${space.lg};
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    gap: 8px;
    width: calc(${sizes.sidebarWidth} - ${space.lg});
    max-width: none;
    margin: 0;
    padding: ${space.xl} 12px;
  }
`;

// The app name, shown on top of the sidebar only.
const Brand = styled.p`
  display: none;
  @media ${desktopQuery} {
    display: block;
    margin: 0 ${space.sm} ${space.xl};
    color: ${colors.text};
    font-size: 1.25rem;
    font-weight: ${fontWeights.bold};
  }
`;

const NavItem = styled(NavLink)`
  position: relative;
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-width: ${sizes.touchTarget};
  gap: 6px;
  min-height: 50px;
  padding: ${space.xs} ${space.md};
  border-radius: 18px;
  color: ${colors.textMuted};
  text-align: center;
  text-decoration: none;
  ${pressable}
  svg {
    font-size: 1.5rem;
  }
  /* Phone: inactive items are icon-only (aria-label names them), the active one is a volt glass pill with label.
     Only the label is hidden: an app icon is a span itself and always the first child. */
  > span:not(:first-child) {
    display: none;
    font-size: 0.875rem;
    font-weight: ${fontWeights.display};
  }
  &:hover {
    background-color: ${colors.glassHighlight};
  }
  &[aria-current='page'] {
    flex: 0 0 auto;
    flex-direction: row;
    gap: ${space.sm};
    ${primaryGlassSurface}
    ${sheen(true)}
    /* One shared name: during a page change the pill slides from the old to the new item. */
    view-transition-name: nav-pill;
    animation: ${selectBounce} ${duration.base} ${easing.spring};
    > span:not(:first-child) {
      display: inline;
    }
  }

  /* Sidebar tiles: icon and label in a row, glass like the profile menu rows. */
  @media ${desktopQuery} {
    flex: 0 0 auto;
    flex-direction: row;
    justify-content: flex-start;
    gap: ${space.md};
    min-height: 48px;
    padding: ${space.sm} ${space.md};
    border: 1px solid ${colors.glassEdge};
    border-radius: 18px;
    color: ${colors.text};
    text-align: left;
    > span:not(:first-child) {
      display: inline;
      font-size: 0.875rem;
      font-weight: ${fontWeights.bold};
    }
    &[aria-current='page'] {
      flex: 0 0 auto;
      ${primaryGlassSurface}
      ${sheen(true)}
    }
    /* The icon (react-icon or app icon) in the link color. */
    &:not([aria-current='page']) > :first-child {
      font-size: 1.125rem;
      color: ${colors.link};
    }
  }
`;
