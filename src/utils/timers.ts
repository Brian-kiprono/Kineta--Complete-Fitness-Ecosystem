/**
 * Drift-free elapsed time calculation based on epoch timestamps.
 * Ensures timers remain accurate even if browser tabs throttle setInterval.
 */
export function calculateElapsedMs(
  accumulatedMs: number,
  isPaused: boolean,
  lastResumedEpochMs: number | null,
  nowMs: number = Date.now(),
): number {
  if (isPaused || lastResumedEpochMs === null) {
    return Math.max(0, accumulatedMs);
  }
  return Math.max(0, accumulatedMs + Math.max(0, nowMs - lastResumedEpochMs));
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
