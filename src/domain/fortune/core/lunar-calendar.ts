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
import { diffDays, jstInstant, mod } from "./date.ts";

export interface LunarDate {
  /** The month, 1 to 12. */
  readonly month: number;
  /** The day of the month, 1 to 30. */
  readonly day: number;
  readonly isLeap: boolean;
}

/**
 * The month the `k`th principal term after 0° names, `k` from 1 (穀雨 at 30°,
 * the third month) to 12 (春分 at 360°, the second).
 */
export const monthOfChuki = (k: number): number => mod(k + 1, 12) + 1;

/**
 * The date (a JST calendar day) in the lunisolar calendar. The month is named
 * after the first principal term after the month's first day, where the term
 * falls before the next month starts, and after the term before it otherwise.
 */
export const toLunarDate = (date: SimpleDate): Option.Option<LunarDate> =>
  pipe(
    lunationContaining(date),
    Option.map(({ start, next }): LunarDate => {
      const startInstant = jstInstant(start, 0);
      const k = Math.floor(sunLongitude(startInstant) / 30) + 1;
      const day = diffDays(start, date) + 1;
      return pipe(
        searchSunLongitude(k * 30, startInstant, diffDays(start, next)),
        Option.match({
          onNone: () => ({ day, isLeap: true, month: monthOfChuki(k - 1) }),
          onSome: () => ({ day, isLeap: false, month: monthOfChuki(k) }),
        })
      );
    })
  );
