// Duotone system icons from mockup V5 (design-handoff/app-mockup/mockup-v5.html,
// "Icon-Satz"): 24 px grid, 2 px strokes, the second layer at 50 % opacity. Every
// shape uses currentColor, so an icon takes the color of its text.
const half = { fill: 'currentColor', opacity: 0.5 };
const full = { fill: 'currentColor' };
const line = { stroke: 'currentColor', strokeWidth: 2, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };

export const ICON_PATHS = {
  home: (
    <>
      <path d="M3.5 10.5 12 3.5l8.5 7V20a1.5 1.5 0 0 1-1.5 1.5h-4v-6H9v6H5a1.5 1.5 0 0 1-1.5-1.5Z" {...half} />
      <path d="M12 3.5 3.5 10.5M12 3.5l8.5 7" {...line} />
      <rect x="9" y="15.5" width="6" height="6" rx="1.2" {...full} />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="4" {...half} />
      <path d="M3 9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v1H3Z" {...full} />
      <rect x="7" y="2.5" width="2.2" height="5" rx="1.1" {...full} />
      <rect x="14.8" y="2.5" width="2.2" height="5" rx="1.1" {...full} />
      <circle cx="8.5" cy="14.5" r="1.6" {...full} />
      <circle cx="12" cy="14.5" r="1.6" {...full} />
      <circle cx="15.5" cy="14.5" r="1.6" {...full} />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4.2" {...full} />
      <path d="M4 20.5c.6-4 3.8-6.5 8-6.5s7.4 2.5 8 6.5Z" {...half} />
    </>
  ),
  fire: (
    <>
      <path d="M12 22a7 7 0 0 1-7-7c0-3 1.6-5.2 3.2-6.9.4 2 1.4 3.3 2.6 3.9C10.5 8 12 4.6 14.6 2c.6 3.4 4.4 6.4 4.4 11.4A7 7 0 0 1 12 22Z" {...half} />
      <path d="M12 22a3.6 3.6 0 0 1-3.6-3.6c0-2 1.6-3.4 2.4-4.8.4 1 1.2 1.8 2 2.1.2-1.4.8-2.6 1.6-3.4.6 1.8 1.2 3 1.2 4.9A3.6 3.6 0 0 1 12 22Z" {...full} />
    </>
  ),
  dumbbell: (
    <>
      <rect x="2" y="7" width="3" height="6" rx="1.2" {...half} />
      <rect x="5" y="4.5" width="3.5" height="11" rx="1.5" {...full} />
      <rect x="8.5" y="8.8" width="7" height="2.4" rx="1.2" {...half} />
      <rect x="15.5" y="4.5" width="3.5" height="11" rx="1.5" {...full} />
      <rect x="19" y="7" width="3" height="6" rx="1.2" {...half} />
      <path d="M10 15.5v6l5-3Z" {...full} />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="13.5" r="8" {...half} />
      <path d="M12 13.5V8.5" {...line} strokeWidth={2.4} />
      <rect x="9" y="1.5" width="6" height="2.6" rx="1.3" {...full} />
      <circle cx="12" cy="13.5" r="2" {...full} />
    </>
  ),
  trophy: (
    <>
      <path d="M7 3h10v6a5 5 0 0 1-10 0Z" {...full} />
      <path d="M7 5H4v2a4 4 0 0 0 3.6 4M17 5h3v2a4 4 0 0 1-3.6 4" {...line} opacity={0.5} />
      <rect x="10.8" y="13" width="2.4" height="4" {...half} />
      <rect x="7.5" y="17" width="9" height="3.5" rx="1.5" {...full} />
    </>
  ),
  play: <path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5Z" {...full} />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" {...line} strokeWidth={2.6} />,
  back: <path d="M15 5 8 12l7 7" {...line} strokeWidth={2.2} />,
  close: <path d="m6 6 12 12M18 6 6 18" {...line} strokeWidth={2.2} />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" {...half} />
      <path d="M12 7v5l3 2" {...line} />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 5-9 5-9-5Z" {...full} />
      <path d="m3 12.5 9 5 9-5" {...line} opacity={0.5} />
    </>
  ),
  up: (
    <>
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity={0.3} />
      <path d="M12 17V7.5M7.5 11.5 12 7l4.5 4.5" {...line} strokeWidth={2.2} />
    </>
  ),
  avg: (
    <>
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity={0.3} />
      <path d="M7 14.5 10 11l3 2.5 4-5" {...line} />
    </>
  ),
  sets: (
    <>
      <rect x="3" y="4" width="18" height="4.5" rx="2" {...full} />
      <rect x="3" y="10" width="18" height="4.5" rx="2" fill="currentColor" opacity={0.7} />
      <rect x="3" y="16" width="18" height="4.5" rx="2" fill="currentColor" opacity={0.45} />
    </>
  ),
};
