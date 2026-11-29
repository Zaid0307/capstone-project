import styled from 'styled-components';
import { useTestAssets } from '../../assets/testAssets';

// An icon of the app's own icon set (graphics team, e.g. 'navigation/today').
// The SVG is used as a mask, so it takes the current text colour like the
// react-icons it replaces. Without the test assets, `fallback` is shown.
export default function AppIcon({ id, fallback = null, size = '1.5rem', className }) {
  const { icons } = useTestAssets();
  const url = icons?.[id];
  if (!url) return fallback;
  return <Mask aria-hidden="true" className={className} $url={url} $size={size} />;
}

const Mask = styled.span`
  display: inline-block;
  flex-shrink: 0;
  width: ${props => props.$size};
  height: ${props => props.$size};
  background-color: currentColor;
  -webkit-mask: url(${props => props.$url}) center / contain no-repeat;
  mask: url(${props => props.$url}) center / contain no-repeat;
`;
