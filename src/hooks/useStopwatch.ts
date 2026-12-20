import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {triggerHapticFeedback} from '../utils/timeFormat';

export interface LapRecord {
  id: number;
  lapNumber: number;
  durationMs: number;
  totalMs: number;
}

export interface LapExtremes {
  fastestId: number | null;
  slowestId: number | null;
}

export interface StopwatchController {
  isRunning: boolean;
  isIdle: boolean;
  totalMs: number;
  currentLapMs: number;
  laps: LapRecord[];
  extremes: LapExtremes;
  toggleStartStop: () => void;
  handleLapOrReset: () => void;
}

export function useStopwatch(): StopwatchController {
  const [isRunning, setIsRunning] = useState(false);
  const [totalMs, setTotalMs] = useState(0);
  const [currentLapMs, setCurrentLapMs] = useState(0);
  const [laps, setLaps] = useState<LapRecord[]>([]);

  const accumulatedTotalRef = useRef(0);
  const accumulatedLapRef = useRef(0);
  const startTimestampRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const nextLapIdRef = useRef(1);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const acquireWakeLock = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator) || wakeLockRef.current) {
      return;
    }
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
    } catch {
      // Ignore if Wake Lock is unsupported or denied by browser power policy.
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    const sentinel = wakeLockRef.current;
    if (!sentinel) return;
    wakeLockRef.current = null;
    try {
      if (!sentinel.released) {
        await sentinel.release();
      }
    } catch {
      // Ignore wake lock release errors.
    }
  }, []);

  const stopAnimationLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const syncFrame = useCallback(() => {
    const startedAt = startTimestampRef.current;
    if (startedAt === null) return;

    const now = performance.now();
    const delta = Math.max(0, now - startedAt);
    setTotalMs(accumulatedTotalRef.current + delta);
    setCurrentLapMs(accumulatedLapRef.current + delta);
  }, []);

  const startAnimationLoop = useCallback(() => {
    stopAnimationLoop();
    const tick = () => {
      if (startTimestampRef.current === null) return;
      syncFrame();
      rafIdRef.current = requestAnimationFrame(tick);
    };
    rafIdRef.current = requestAnimationFrame(tick);
  }, [stopAnimationLoop, syncFrame]);

  const start = useCallback(() => {
    if (startTimestampRef.current !== null) return;
    triggerHapticFeedback(25);
    startTimestampRef.current = performance.now();
    setIsRunning(true);
    startAnimationLoop();
    void acquireWakeLock();
  }, [acquireWakeLock, startAnimationLoop]);

  const stop = useCallback(() => {
    const startedAt = startTimestampRef.current;
    if (startedAt === null) return;
    triggerHapticFeedback(25);

    const now = performance.now();
    const delta = Math.max(0, now - startedAt);

    accumulatedTotalRef.current += delta;
    accumulatedLapRef.current += delta;
    startTimestampRef.current = null;

    stopAnimationLoop();
    setTotalMs(accumulatedTotalRef.current);
    setCurrentLapMs(accumulatedLapRef.current);
    setIsRunning(false);
    void releaseWakeLock();
  }, [releaseWakeLock, stopAnimationLoop]);

  const recordLap = useCallback(() => {
    const startedAt = startTimestampRef.current;
    if (startedAt === null) return;
    triggerHapticFeedback(25);

    const now = performance.now();
    const delta = Math.max(0, now - startedAt);

    const lapDuration = accumulatedLapRef.current + delta;
    const splitTotal = accumulatedTotalRef.current + delta;

    accumulatedTotalRef.current = splitTotal;
    accumulatedLapRef.current = 0;
    startTimestampRef.current = now;

    setTotalMs(splitTotal);
    setCurrentLapMs(0);

    const id = nextLapIdRef.current++;
    setLaps((prev) => [
      {
        id,
        lapNumber: prev.length + 1,
        durationMs: lapDuration,
        totalMs: splitTotal,
      },
      ...prev,
    ]);
  }, []);

  const reset = useCallback(() => {
    if (startTimestampRef.current !== null) return;
    if (accumulatedTotalRef.current === 0 && laps.length === 0) return;

    triggerHapticFeedback(25);
    stopAnimationLoop();
    accumulatedTotalRef.current = 0;
    accumulatedLapRef.current = 0;
    startTimestampRef.current = null;
    nextLapIdRef.current = 1;

    setTotalMs(0);
    setCurrentLapMs(0);
    setLaps([]);
    void releaseWakeLock();
  }, [laps.length, releaseWakeLock, stopAnimationLoop]);

  const toggleStartStop = useCallback(() => {
    if (startTimestampRef.current !== null) {
      stop();
    } else {
      start();
    }
  }, [start, stop]);

  const handleLapOrReset = useCallback(() => {
    if (startTimestampRef.current !== null) {
      recordLap();
    } else if (accumulatedTotalRef.current > 0 || laps.length > 0) {
      reset();
    }
  }, [laps.length, recordLap, reset]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && startTimestampRef.current !== null) {
        syncFrame();
        void acquireWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [acquireWakeLock, syncFrame]);

  useEffect(() => {
    return () => {
      stopAnimationLoop();
      void releaseWakeLock();
    };
  }, [releaseWakeLock, stopAnimationLoop]);

  const extremes = useMemo<LapExtremes>(() => {
    if (laps.length < 2) {
      return {fastestId: null, slowestId: null};
    }

    let fastest = laps[0];
    let slowest = laps[0];

    for (let i = 1; i < laps.length; i += 1) {
      const lap = laps[i];
      if (lap.durationMs < fastest.durationMs) {
        fastest = lap;
      }
      if (lap.durationMs > slowest.durationMs) {
        slowest = lap;
      }
    }

    const fastestSec = Math.floor(fastest.durationMs / 1000);
    const slowestSec = Math.floor(slowest.durationMs / 1000);

    if (fastest.id === slowest.id || fastestSec === slowestSec) {
      return {fastestId: null, slowestId: null};
    }

    return {
      fastestId: fastest.id,
      slowestId: slowest.id,
    };
  }, [laps]);

  const isIdle = !isRunning && totalMs === 0 && laps.length === 0;

  return {
    isRunning,
    isIdle,
    totalMs,
    currentLapMs,
    laps,
    extremes,
    toggleStartStop,
    handleLapOrReset,
  };
}
