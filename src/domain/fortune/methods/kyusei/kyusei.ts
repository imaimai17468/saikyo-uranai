/**
 * Nine Star Ki: the star of the birth year (本命星).
 *
 * - The year starts at 立春 (the Sun at 315°), so a birth before it takes the
 *   year before.
 * - The star is `(11 − (year mod 9)) mod 9`, with 0 read as 9. 2024 is 三碧木星,
 *   2025 二黒土星, 2000 九紫火星 and 1990 一白水星: the stars run back from 9
 *   to 1 year by year.
 * A birth on the day of 立春 is read as noon JST, and the time of 立春 is
 * returned for the page to name.
 */
import { Option, pipe } from "effect";
import type { DayBoundary } from "@/domain/fortune/core/astro.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { formatJstTime, mod } from "@/domain/fortune/core/date.ts";
import { isRisshun, solarMonthOf } from "@/domain/fortune/core/ganzhi.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

export const STARS: readonly [string, ...string[]] = [
  "一白水星",
  "二黒土星",
  "三碧木星",
  "四緑木星",
  "五黄土星",
  "六白金星",
  "七赤金星",
  "八白土星",
  "九紫火星",
];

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

export interface KyuseiRaw {
  readonly star: string;
  readonly solarYear: number;
  /** The time of 立春 where the birth day is the day of 立春. */
  readonly risshunTime: Option.Option<string>;
}

const risshunTimeOf = (
  boundary: Option.Option<DayBoundary>
): Option.Option<string> =>
  pipe(
    boundary,
    Option.filter(() => isRisshun(boundary)),
    Option.map((value) => formatJstTime(value.instant))
  );

export const calcKyusei = (date: SimpleDate): KyuseiRaw => {
  const solar = solarMonthOf(date);
  return {
    risshunTime: risshunTimeOf(solar.setsuiriToday),
    solarYear: solar.solarYear,
    star: pick(STARS, honmeiStarNumber(solar.solarYear) - 1),
  };
};

export const kyuseiMethod = (date: SimpleDate): MethodResult => {
  const { solarYear } = calcKyusei(date);
  const index = honmeiStarNumber(solarYear) - 1;
  return {
    headline: pick(STARS, index),
    id: "kyusei",
    themes: [pick(STAR_THEMES, index)],
  };
};
