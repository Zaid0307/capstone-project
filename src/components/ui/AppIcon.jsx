import styled from 'styled-components';
import { useTestAssets } from '../../assets/testAssets';

// An icon of the app's own icon set (graphics team, e.g. 'navigation/today').
// The SVG is used as a mask, so it takes the current text colour like the
// react-icons it replaces. Two-coloured icons (`muscle/*`, or `multicolor`) are
// drawn as an <img> instead, so they keep their colours. Raster files (PNG/WebP,
// e.g. the detailed illustrations of G20) are always drawn as an <img>.
// Without the test assets, `fallback` is shown.
export default function AppIcon({ id, fallback = null, size = '1.5rem', className, multicolor = id?.startsWith('muscle/') }) {
  const { icons } = useTestAssets();
  const url = icons?.[id];
  if (!url) return fallback;
  const isRaster = !/\.svg(\?|#|$)/i.test(url);
  if (multicolor || isRaster) return <Picture src={url} alt="" aria-hidden="true" className={className} $size={size} />;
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

const Picture = styled.img`
  display: inline-block;
  flex-shrink: 0;
  width: ${props => props.$size};
  height: ${props => props.$size};
  object-fit: contain;
`;
