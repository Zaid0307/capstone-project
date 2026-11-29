import styled from 'styled-components';
import { radii, space } from '../../styles/tokens';
import { glassCard } from './glass';

// Card of the V7 look: white glass (72 %), white edge (90 %), radius 24, no shadow.
const GlassCard = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space.lg};
  min-width: 0;
  padding: 18px;
  border-radius: ${radii.large};
  ${glassCard}
`;

export default GlassCard;
