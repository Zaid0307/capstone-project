import styled from 'styled-components';
import { useTestAssets } from '../../assets/testAssets';

// An icon of the app's own icon set (graphics team, e.g. 'navigation/today').
// The SVG is used as a mask, so it takes the current text colour like the
// react-icons it replaces. Two-coloured icons (`muscle/*`, or `multicolor`) are
// drawn as an <img> instead, so they keep their colours. Raster files (PNG/WebP,
// e.g. the detailed illustrations of G20) are always drawn as an <img>.
// Without the test assets, `fallback` is shown.
// Size guard (G20, E174): a detailed raster illustration is never drawn smaller
// than MIN_ILLUSTRATION_PX (48 px); asked for less, `fallback` is shown instead
// (small places change their layout, not the image). SVG icons are not affected.
export const MIN_ILLUSTRATION_PX = 48;

export const isRasterUrl = url => !/\.svg(\?|#|$)/i.test(url ?? '');

// '1.5rem' / '24px' / 24 -> px (1rem = 16px); NaN when the unit is unknown.
function sizeInPx(size) {
  if (typeof size === 'number') return size;
  const match = /^\s*([\d.]+)\s*(rem|px)?\s*$/.exec(size ?? '');
  if (!match) return Number.NaN;
  return Number(match[1]) * (match[2] === 'rem' ? 16 : 1);
}

export default function AppIcon({ id, fallback = null, size = '1.5rem', className, multicolor = id?.startsWith('muscle/') }) {
  const { icons } = useTestAssets();
  const url = icons?.[id];
  if (!url) return fallback;
  const isRaster = isRasterUrl(url);
  if (isRaster && sizeInPx(size) < MIN_ILLUSTRATION_PX) return fallback;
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
