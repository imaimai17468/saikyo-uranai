import { describe, expect, it, vi } from "vite-plus/test";
import { checkAfterPause } from "./pause-timer.ts";

describe(checkAfterPause, () => {
  it("should run the check when the pause passes", () => {
    vi.useFakeTimers();
    const check = vi.fn<() => void>();
    checkAfterPause(false, 800, check);
    vi.advanceTimersByTime(800);
    vi.useRealTimers();

    expect(check).toHaveBeenCalledOnce();
  });

  it("should not run the check when it is cancelled before the pause passes", () => {
    vi.useFakeTimers();
    const check = vi.fn<() => void>();
    const cancel = checkAfterPause(false, 800, check);
    cancel();
    vi.advanceTimersByTime(800);
    vi.useRealTimers();

    expect(check).not.toHaveBeenCalled();
  });

  it("should not run the check when it is paused", () => {
    vi.useFakeTimers();
    const check = vi.fn<() => void>();
    const cancel = checkAfterPause(true, 800, check);
    vi.advanceTimersByTime(800);
    cancel();
    vi.useRealTimers();

    expect(check).not.toHaveBeenCalled();
  });
});
