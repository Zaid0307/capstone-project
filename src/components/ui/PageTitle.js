import styled from 'styled-components';
import { colors, fontWeights } from '../../styles/tokens';

// The main heading of a page (V7: 30 bold). Room on the right keeps it clear
// of the round profile button at the top right.
const PageTitle = styled.h1`
  padding-right: 56px;
  font-size: 1.875rem;
  font-weight: ${fontWeights.bold};
  letter-spacing: -0.01em;
  line-height: 1.35;
`;

// Grey line directly below the title (V7: 13 px), e.g. "Guten Morgen, Alex".
// Place it right after <PageTitle>; it pulls itself up to the title.
export const PageSubtitle = styled.p`
  margin-top: -20px;
  padding-right: 56px;
  color: ${colors.textMuted};
  font-size: 0.8125rem;
`;

export default PageTitle;
