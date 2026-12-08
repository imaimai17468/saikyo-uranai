/**
 * Nine Star Ki: the star of the birth year (本命星).
 *
 * - The year starts at 立春 (the Sun at 315°), so a birth before it takes the
 *   year before.
 * - The star is `(11 − (year mod 9)) mod 9`, with 0 read as 9. 2024 is 三碧木星,
 *   2025 二黒土星, 2000 九紫火星 and 1990 一白水星: the stars run back from 9
 *   to 1 year by year.
 * A birth on the day of 立春 is read as noon JST.
 */
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { mod } from "@/domain/fortune/core/date.ts";
import { solarMonthOf } from "@/domain/fortune/core/ganzhi.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

/** Each star's theme, from 一白水星. */
const STAR_THEMES: readonly [ThemeKey, ...ThemeKey[]] = [
  "insight",
  "care",
  "lead",
  "care",
  "lead",
  "steady",
  "express",
  "steady",
  "express",
];

/** The star, from 1 to 9, of the year counted from 立春. */
export const honmeiStarNumber = (solarYear: number): number =>
  mod(10 - mod(solarYear, 9), 9) + 1;

/** The star, from 1 to 9, the birth year counted from 立春 gives. */
export const birthStarOf = (date: SimpleDate): number =>
  honmeiStarNumber(solarMonthOf(date).solarYear);

/**
 * The palace of the nine (1 to 9, 5 the centre) that `star` stands in during
 * `year`. Each year the star of that year takes the centre, and the others
 * follow in the flying order 5, 6, 7, 8, 9, 1, 2, 3, 4.
 */
export const palaceIn = (star: number, year: number): number =>
  mod(star - honmeiStarNumber(year) + 4, 9) + 1;

export const kyuseiMethod = (date: SimpleDate): MethodResult => ({
  themes: [pick(STAR_THEMES, birthStarOf(date) - 1)],
});
