import styled from 'styled-components';
import { NavLink } from 'react-router-dom';
import { BiBarChartAlt2, BiCalendar, BiDumbbell, BiHomeAlt, BiListUl, BiUserCircle } from 'react-icons/bi';
import {
  colors,
  desktopQuery,
  fontWeights,
  motion,
  radii,
  sizes,
  space,
} from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { routes } from '../../routes';
import { useIsGuest } from '../../auth/useAccess';
import AppIcon from '../ui/AppIcon';
import { floatingGlass } from '../ui/glass';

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
        <NavItem to={routes.plans}>
          <AppIcon id="navigation/plans" fallback={<BiListUl aria-hidden="true" />} />
          <span>{t('nav.plans')}</span>
        </NavItem>
        <NavItem to={routes.exercises}>
          <AppIcon id="navigation/exercises" fallback={<BiDumbbell aria-hidden="true" />} />
          <span>{t('nav.exercises')}</span>
        </NavItem>
        <NavItem to={routes.account}>
          <BiUserCircle aria-hidden="true" />
          <span>{t('account.navSignIn')}</span>
        </NavItem>
      </Nav>
    );
  }

  return (
    <Nav aria-label={t('nav.label')}>
      <Brand>GetFit</Brand>
      <NavItem to={routes.today}>
        <AppIcon id="navigation/today" fallback={<BiHomeAlt aria-hidden="true" />} />
        <span>{t('nav.today')}</span>
      </NavItem>
      <NavItem to={routes.calendar}>
        <AppIcon id="navigation/calendar" fallback={<BiCalendar aria-hidden="true" />} />
        <span>{t('nav.calendar')}</span>
      </NavItem>
      <NavItem to={routes.plans}>
        <AppIcon id="navigation/plans" fallback={<BiListUl aria-hidden="true" />} />
        <span>{t('nav.plans')}</span>
      </NavItem>
      <NavItem to={routes.analysis}>
        <AppIcon id="navigation/analysis" fallback={<BiBarChartAlt2 aria-hidden="true" />} />
        <span>{t('nav.analysis')}</span>
      </NavItem>
      <NavItem to={routes.exercises}>
        <AppIcon id="navigation/exercises" fallback={<BiDumbbell aria-hidden="true" />} />
        <span>{t('nav.exercises')}</span>
      </NavItem>
    </Nav>
  );
}

// Floating glass bar (V7 17-95): white glass with blur and shadow, radius 29,
// 14px from the sides, 22px above the bottom. Desktop: a floating glass sidebar.
const Nav = styled.nav`
  position: fixed;
  right: ${sizes.navigationInset};
  bottom: calc(${sizes.navigationGap} + env(safe-area-inset-bottom, 0px));
  left: ${sizes.navigationInset};
  z-index: 3;
  display: flex;
  align-items: center;
  gap: ${space.xs};
  max-width: 560px;
  min-height: ${sizes.navigationHeight};
  margin: 0 auto;
  padding: 0 ${space.sm};
  border-radius: 29px;
  ${floatingGlass}

  @media ${desktopQuery} {
    top: ${space.lg};
    right: auto;
    bottom: ${space.lg};
    left: ${space.lg};
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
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
  flex: 1 1 0;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-width: 0;
  gap: 6px;
  min-height: 60px;
  padding: ${space.xs};
  border-radius: 20px;
  color: ${colors.textMuted};
  /* Figma 10 px; 11 px is the lower limit for readability. */
  font-size: 0.6875rem;
  text-align: center;
  text-decoration: none;
  transition: background-color ${motion.fast};
  svg {
    font-size: 1.5rem;
  }
  &:hover {
    background-color: ${colors.glassHighlight};
  }
  &[aria-current='page'] {
    background-color: ${colors.highlight};
    color: ${colors.link};
    font-weight: ${fontWeights.medium};
  }
  /* A bar on top marks the current page without relying on color alone. */
  &[aria-current='page']::before {
    content: '';
    position: absolute;
    top: 4px;
    left: 35%;
    right: 35%;
    height: 3px;
    border-radius: ${radii.pill};
    background-color: ${colors.primary};
  }

  /* Sidebar tiles: icon and label in a row, glass like the profile menu rows. */
  @media ${desktopQuery} {
    flex: 0 0 auto;
    flex-direction: row;
    justify-content: flex-start;
    gap: ${space.md};
    min-height: 48px;
    padding: ${space.sm} ${space.md};
    border: 1px solid ${colors.glassBorder};
    border-radius: 18px;
    background-color: ${colors.glassHighlight};
    color: ${colors.text};
    font-size: 0.875rem;
    font-weight: ${fontWeights.bold};
    text-align: left;
    /* The icon (react-icon or app icon) in the link color, as in Figma. */
    & > :first-child {
      font-size: 1.125rem;
      color: ${colors.link};
    }
    &[aria-current='page']::before {
      top: 25%;
      bottom: 25%;
      left: 0;
      right: auto;
      width: 3px;
      height: auto;
    }
  }
`;
