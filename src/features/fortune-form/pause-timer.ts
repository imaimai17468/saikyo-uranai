/** Something to run later, and the cleanup that cancels it. */
export type Cancel = () => void;

const NOTHING_TO_CANCEL: Cancel = () => {
  // Nothing was scheduled.
};

/**
 * Runs `check` once `delayMs` pass, unless `paused`. An IME composing a word
 * pauses it, so the letters it passes through are never checked.
 */
export const checkAfterPause = (
  paused: boolean,
  delayMs: number,
  check: () => void
): Cancel => {
  if (paused) {
    return NOTHING_TO_CANCEL;
  }
  const timer = setTimeout(check, delayMs);
  return () => {
    clearTimeout(timer);
  };
};
