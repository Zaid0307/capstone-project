import { ICON_PATHS } from './iconPaths';

// A duotone icon of mockup V5 by name (see iconPaths.jsx). Decorative by default:
// pass a label to give it a name for screen readers.
export default function Icon({ name, size = 24, label, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
    >
      {ICON_PATHS[name]}
    </svg>
  );
}
