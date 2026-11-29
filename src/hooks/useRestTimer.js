import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalStorage } from 'usehooks-ts';
import { alertRestEnd, prepareSound, useTrainingAlerts } from '../components/workout/trainingAlerts';

const STEP_SECONDS = 15;
// A rest that ended longer ago than this (e.g. found after a reload) gives no alert.
const LATE_ALERT_MS = 10000;

// The rest timer between sets. Stored as an end time, so it keeps running after
// a reload or when the phone was locked: { endsAt, duration } (ms since epoch, s).
export default function useRestTimer() {
  const [timer, setTimer, removeTimer] = useLocalStorage('restTimer', null);
  const [now, setNow] = useState(() => Date.now());

  const isRunning = Boolean(timer);
  useEffect(() => {
    if (!isRunning) return undefined;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [isRunning]);

  const remaining = timer ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : 0;
  const isDone = isRunning && remaining === 0;

  // E109: vibration (and a beep, if chosen) once per rest when it is over. The
  // end is a time stamp: a timeout set for that moment also fires when the page
  // was in the background (where the 250 ms interval is slowed down), and coming
  // back to the page checks again.
  const [alerts] = useTrainingAlerts();
  const alertsRef = useRef(alerts);
  useEffect(() => {
    alertsRef.current = alerts;
  });
  const alerted = useRef(null);
  const endsAt = timer?.endsAt ?? null;
  useEffect(() => {
    if (!endsAt) return undefined;
    const check = () => {
      const late = Date.now() - endsAt;
      if (late < 0 || alerted.current === endsAt) return;
      alerted.current = endsAt;
      setNow(Date.now());
      if (late <= LATE_ALERT_MS) alertRestEnd(alertsRef.current);
    };
    const id = setTimeout(check, Math.max(0, endsAt - Date.now()));
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(id);
      document.removeEventListener('visibilitychange', check);
    };
  }, [endsAt]);

  const start = useCallback(
    seconds => {
      if (!seconds || seconds <= 0) return;
      if (alertsRef.current.sound) prepareSound();
      setNow(Date.now());
      setTimer({ endsAt: Date.now() + seconds * 1000, duration: seconds });
    },
    [setTimer]
  );

  const adjust = useCallback(
    direction =>
      setTimer(current => {
        if (!current) return current;
        const endsAt = Math.max(Date.now(), current.endsAt + direction * STEP_SECONDS * 1000);
        return { ...current, endsAt, duration: Math.max(0, current.duration + direction * STEP_SECONDS) };
      }),
    [setTimer]
  );

  return { isRunning, isDone, remaining, duration: timer?.duration ?? 0, start, adjust, stop: removeTimer };
}

export { STEP_SECONDS };
