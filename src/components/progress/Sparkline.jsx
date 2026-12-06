import { useId } from 'react';
import { colors } from '../../styles/tokens';

const WIDTH = 120;
const HEIGHT = 44;
const PAD = 4;

// Tiny trend line with a soft area and a dot on the latest value. Decorative:
// the numbers next to it carry the meaning. values: oldest first.
export default function Sparkline({ values }) {
  const gradientId = useId();
  if (values.length < 2) return null;
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = high - low || 1;
  const x = index => PAD + (index / (values.length - 1)) * (WIDTH - 2 * PAD);
  const y = value => PAD + (1 - (value - low) / span) * (HEIGHT - 2 * PAD);
  const points = values.map(
    (value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`
  );
  const last = values.length - 1;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width="100%"
      height={HEIGHT}
      aria-hidden="true"
      focusable="false"
      style={{ maxWidth: WIDTH, overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0"
            style={{ stopColor: colors.accent, stopOpacity: 0.3 }}
          />
          <stop
            offset="1"
            style={{ stopColor: colors.accent, stopOpacity: 0 }}
          />
        </linearGradient>
      </defs>
      <polygon
        points={`${x(0)},${HEIGHT} ${points.join(' ')} ${x(last)},${HEIGHT}`}
        fill={`url(#${gradientId})`}
      />
      <polyline
        points={points.join(' ')}
        fill="none"
        style={{ stroke: colors.accent }}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={x(last)}
        cy={y(values[last])}
        r="4"
        style={{ fill: colors.accent, stroke: colors.background }}
        strokeWidth="2"
      />
    </svg>
  );
}
