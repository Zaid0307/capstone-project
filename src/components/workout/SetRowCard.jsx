import styled from 'styled-components';
import { colors, fontWeights, space } from '../../styles/tokens';

// The open set of a training: a V7 List Row (radius 22, title 16 bold,
// description 12 grey) that also holds the fields of the set below the text.
// The shared ListRow (components/ui) is text only, so the open set has its own.
export default function SetRowCard({ title, description, isActive = false, children }) {
  return (
    <Card $isActive={isActive}>
      <Title>{title}</Title>
      {description && <Description>{description}</Description>}
      {children}
    </Card>
  );
}

const Card = styled.div`
  display: grid;
  gap: 6px;
  width: 100%;
  min-height: 76px;
  padding: 14px 18px;
  border: 1px solid ${props => (props.$isActive ? colors.link : colors.line)};
  border-radius: 22px;
  background-color: ${colors.glass};
  color: ${colors.text};
  overflow-wrap: anywhere;
`;

const Title = styled.span`
  font-size: 1rem;
  font-weight: ${fontWeights.bold};
  line-height: 1.35;
`;

const Description = styled.span`
  margin-bottom: ${space.xs};
  color: ${colors.textMuted};
  font-size: 0.75rem;
`;
