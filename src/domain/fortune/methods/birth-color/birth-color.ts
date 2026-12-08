/**
 * The birth colour, which is this app's own: its family comes from the month
 * (twelve families) and its depth from the day (1–10 pale, 11–20 clear, 21 on
 * deep), 36 colours using no other service's table or wording.
 */
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";
import { BIRTH_COLOR_FAMILIES } from "./birth-color.content.ts";

/** Each family's theme, from January. */
const FAMILY_THEMES: readonly [ThemeKey, ...ThemeKey[]] = [
  "free",
  "care",
  "free",
  "insight",
  "free",
  "care",
  "express",
  "lead",
  "steady",
  "lead",
  "steady",
  "insight",
];

/** The birth colour. */
export interface BirthColor {
  readonly name: string;
  readonly hex: string;
  /** A line to set beside the swatch. */
  readonly message: string;
}

const toneIndexOf = (day: number): number =>
  Number(day > 10) + Number(day > 20);

export const birthColorOf = ({ month, day }: SimpleDate): BirthColor => {
  const family = pick(BIRTH_COLOR_FAMILIES, month - 1);
  const tone = pick(family.tones, toneIndexOf(day));
  return { hex: tone.hex, message: `${family.trait}の色。`, name: tone.name };
};

export const birthColorMethod = ({ month }: SimpleDate): MethodResult => ({
  themes: [pick(FAMILY_THEMES, month - 1)],
});
