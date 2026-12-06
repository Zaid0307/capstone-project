import styled from 'styled-components';
import Navigation from '../navigation/Navigation';
import ProfileMenu from '../ui/ProfileMenu';
import { pageEnter } from '../../styles/motion';
import { desktopQuery, navigationOffset, sizes, space } from '../../styles/tokens';

// `isWide` gives pages with side-by-side areas more room on large screens.
// `columns` flows the page into two columns from 1200px on (head and cards stay whole).
// `hideNavigation` is for focused tasks such as editing a plan; those pages have
// their own top bar, so the settings button at the top right is left out as well.
// Page head as in Figma: grey subtitle (PageSubtitle), title (PageTitle) and the
// 44 x 44 settings button with the profile menu at the top right.
export default function PageLayout({ children, isWide = false, hideNavigation = false, columns = false }) {
  return (
    <>
      <Main $isWide={isWide || columns} $columns={columns} $hasNavigation={!hideNavigation}>
        {!hideNavigation && (
          <Corner>
            <ProfileMenu />
          </Corner>
        )}
        {children}
      </Main>
      {!hideNavigation && <Navigation />}
    </>
  );
}

const widthOf = props => (props.$columns ? '1080px' : '960px');

const Main = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${space.xl};
  width: 100%;
  min-width: 0;
  max-width: ${props => (props.$isWide ? widthOf(props) : sizes.contentMax)};
  position: relative;
  margin: 0 auto;
  ${pageEnter}
  /* Room for the fixed navigation at the bottom. */
  padding: ${space.xl} ${space.lg}
    ${props => (props.$hasNavigation ? `calc(${navigationOffset} + ${space.lg})` : space.xl)};
  /* Desktop: the sidebar takes the left side, the page starts next to it. */
  ${props =>
    props.$hasNavigation &&
    `@media ${desktopQuery} {
      max-width: calc(${props.$isWide ? widthOf(props) : sizes.contentMax} + ${sizes.sidebarWidth} + ${space.xl});
      margin-left: 0;
      padding-left: calc(${sizes.sidebarWidth} + ${space.xl});
    }`}
  ${props =>
    props.$columns &&
    `@media (min-width: 1200px) {
      display: block;
      padding-right: calc(${space.lg} + 56px);
      column-count: 2;
      column-gap: ${space.xl};
      > *:not(${Corner}) {
        width: 100%;
        margin-bottom: ${space.xl};
        break-inside: avoid;
      }
    }`}
`;

// The settings button sits at the top right, level with the page head.
const Corner = styled.div`
  position: absolute;
  top: ${space.xl};
  right: ${space.lg};
  z-index: 5;
`;
