import { useEffect } from 'react';
import { useLocalStorage } from 'usehooks-ts';

// Training helpers in the gym (E109): keep the screen on while a training runs,
// vibrate and optionally beep when a rest is over. Chosen per device in the
// training settings.
export const TRAINING_ALERTS_KEY = 'trainingAlerts';
export const DEFAULT_TRAINING_ALERTS = { keepAwake: true, vibrate: true, sound: false };

export function useTrainingAlerts() {
  const [stored, setStored] = useLocalStorage(TRAINING_ALERTS_KEY, DEFAULT_TRAINING_ALERTS);
  const alerts = { ...DEFAULT_TRAINING_ALERTS, ...(stored && typeof stored === 'object' ? stored : {}) };
  const change = (name, value) => setStored(current => ({ ...DEFAULT_TRAINING_ALERTS, ...current, [name]: value }));
  return [alerts, change];
}

export const canKeepAwake = () => typeof navigator !== 'undefined' && Boolean(navigator.wakeLock?.request);
export const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

// One audio context for the whole page. Browsers only let it play after a tap,
// so it is created (or resumed) when a rest starts, which always follows a tap.
let audioContext = null;
export function prepareSound() {
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') audioContext.resume();
  } catch {
    audioContext = null;
  }
}

// Two short beeps (no sound file needed).
function beep() {
  if (!audioContext) return;
  try {
    const start = audioContext.currentTime;
    for (const offset of [0, 0.25]) {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, start + offset);
      gain.gain.exponentialRampToValueAtTime(0.3, start + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.18);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start + offset);
      oscillator.stop(start + offset + 0.2);
    }
  } catch {
    // Sound is a bonus.
  }
}

// What happens when a rest is over, by the chosen settings.
export function alertRestEnd({ vibrate, sound }) {
  if (vibrate && canVibrate()) {
    try {
      navigator.vibrate([200, 100, 200]);
    } catch {
      // Some browsers forbid vibration (e.g. without a tap before).
    }
  }
  if (sound) beep();
}

// Keeps the screen on while `active` (Screen Wake Lock API). The browser drops
// the lock when the page is hidden, so it is asked for again when the page comes
// back. Without the API nothing happens; the settings say so (fallback).
export function useWakeLock(active) {
  useEffect(() => {
    if (!active || !canKeepAwake()) return undefined;
    let lock = null;
    let ended = false;
    const request = async () => {
      if (document.visibilityState !== 'visible' || (lock && !lock.released)) return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (ended) next.release();
        else lock = next;
      } catch {
        // Refused (battery saver, no permission): the screen behaves as usual.
      }
    };
    request();
    document.addEventListener('visibilitychange', request);
    return () => {
      ended = true;
      document.removeEventListener('visibilitychange', request);
      lock?.release().catch(() => {});
    };
  }, [active]);
}
