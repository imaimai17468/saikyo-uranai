/**
 * The lunisolar calendar of the Tenpō reform (旧暦), as the National
 * Astronomical Observatory of Japan's 暦Wiki describes it:
 * - The JST day holding a new moon is the first of a month.
 * - A month is named after the principal term (中気, the Sun at a multiple of
 *   30°) it holds: 雨水 (330°) names the first month, 春分 (0°) the second,
 *   穀雨 (30°) the third, through 冬至 (270°) for the eleventh and 大寒 (300°)
 *   for the twelfth.
 * - A month holding no principal term is a leap month and takes the name of
 *   the month before it.
 *
 * A month holding two principal terms, as in the 2033 problem, is not
 * handled; no date from 1900 to 2030 meets one.
 */
import { Option, pipe } from "effect";
import {
  lunationContaining,
  searchSunLongitude,
  sunLongitude,
} from "./astro.ts";
import type { SimpleDate } from "./date.ts";
import { compareDate, diffDays, jstDateOf, jstInstant, mod } from "./date.ts";

export interface LunarDate {
  /** The month, 1 to 12. */
  readonly month: number;
  /** The day of the month, 1 to 30. */
  readonly day: number;
  readonly isLeap: boolean;
}

/** The month a principal term at `longitude` (a multiple of 30°) names. */
export const monthFromChuki = (longitude: number): number =>
  mod(Math.round(longitude / 30) + 1, 12) + 1;

const previousMonth = (month: number): number => mod(month - 2, 12) + 1;

const SEARCH_LIMIT_DAYS = 40;

/** The date (a JST calendar day) in the lunisolar calendar. */
export const toLunarDate = (date: SimpleDate): Option.Option<LunarDate> =>
  pipe(
    lunationContaining(date),
    Option.flatMap(({ start, next }) => {
      const startInstant = jstInstant(start, 0);
      const chukiLongitude = mod(
        Math.floor(sunLongitude(startInstant) / 30) * 30 + 30,
        360
      );
      return pipe(
        searchSunLongitude(chukiLongitude, startInstant, SEARCH_LIMIT_DAYS),
        Option.map((chuki) => {
          const month = monthFromChuki(chukiLongitude);
          const day = diffDays(start, date) + 1;
          const holdsChuki = compareDate(jstDateOf(chuki), next) < 0;
          if (holdsChuki) {
            return { day, isLeap: false, month };
          }
          return { day, isLeap: true, month: previousMonth(month) };
        })
      );
    })
  );
