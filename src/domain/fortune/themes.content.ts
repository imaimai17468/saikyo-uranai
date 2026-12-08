/** What each theme is called in the reading's heading and text. */
import type { ThemeKey } from "@/domain/fortune/types.ts";

/** The theme names, such as 「先頭に立つ力」. */
export const THEME_LABELS = {
  care: "寄りそう力",
  express: "表現する力",
  free: "変化を楽しむ力",
  insight: "見抜く力",
  lead: "先頭に立つ力",
  steady: "積み上げる力",
} satisfies Record<ThemeKey, string>;
