export interface FormattedTimeParts {
  hours: string;
  minutes: string;
  seconds: string;
  fullText: string;
}

export function formatStopwatchParts(ms: number): FormattedTimeParts {
  const safeMs = Math.max(0, Number.isFinite(ms) ? ms : 0);
  const totalSeconds = Math.floor(safeMs / 1000);

  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return {
    hours: hh,
    minutes: mm,
    seconds: ss,
    fullText: `${hh}:${mm}:${ss}`,
  };
}

export function triggerHapticFeedback(pattern: number | number[] = 25): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore vibration errors on browsers that restrict haptics.
  }
}
