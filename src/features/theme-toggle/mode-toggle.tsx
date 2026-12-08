"use client";

import { useTheme } from "next-themes";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { Button } from "@/shared/ui/button";
import {
  needsThemeNormalization,
  resolveThemeCycle,
  toggleLabel,
} from "./theme-cycle.ts";

// ハイドレーション検出用。購読対象の外部システムは存在しないため subscribe は
// 何も通知しない。サーバスナップショット false がそのまま SSR ガードになる。
const emptySubscribe = () => () => {
  /* empty */
};

export const ModeToggle = () => {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (needsThemeNormalization({ theme })) {
      setTheme("light");
    }
  }, [theme, setTheme]);

  const { current, next } = resolveThemeCycle({ theme }, mounted);
  const ariaLabel = toggleLabel(mounted, current);

  const toggleTheme = useCallback(() => {
    if (mounted) {
      setTheme(next);
    }
  }, [mounted, next, setTheme]);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-disabled={!mounted}
      className="min-h-11 min-w-11 aria-disabled:pointer-events-none"
      aria-label={ariaLabel}
    >
      <span aria-hidden="true" className="font-display text-lg dark:hidden">
        昼
      </span>
      <span
        aria-hidden="true"
        className="hidden font-display text-lg dark:inline"
      >
        夜
      </span>
    </Button>
  );
};
