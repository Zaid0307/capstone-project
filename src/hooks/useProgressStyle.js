import { useLocalStorage } from 'usehooks-ts';

export const PROGRESS_STYLES = ['fill', 'bars'];

// How the plan view shows the progress per exercise: the row fills up to the
// percentage ('fill', default) or one thin bar per set ('bars'). Chosen in the
// settings (appearance); remembered on this device only (not part of the profile sync).
export default function useProgressStyle() {
  const [stored, setStyle] = useLocalStorage('progressStyle', 'fill');
  return [PROGRESS_STYLES.includes(stored) ? stored : 'fill', setStyle];
}
