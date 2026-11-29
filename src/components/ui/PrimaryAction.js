import styled from 'styled-components';
import Button from './Button';

// Main action of a screen (V7 "Primary Action"): full width, 54 high, radius 20,
// 15 bold white on the accent. Works as a link too: <PrimaryAction as={Link} to=…>.
const PrimaryAction = styled(Button)`
  width: 100%;
  min-height: 54px;
  border-radius: 20px;
  font-size: 0.9375rem;
  text-decoration: none;
`;

export default PrimaryAction;
