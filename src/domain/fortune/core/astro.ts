/**
 * The Sun's position, the new moons and the moment the Sun reaches a longitude.
 *
 * astronomy-engine (MIT License, Don Cross) does the astronomy: VSOP87 and
 * NOVAS, accurate to arc seconds for the Sun and to minutes for a new moon.
 * https://github.com/cosinekitty/astronomy
 *
 * An instant is a number of days of Universal Time since 2000-01-01T12:00Z,
 * the unit astronomy-engine takes in place of a `Date` (`jstInstant` in
 * `date.ts` builds one).
 */
import {
  EclipticGeoMoon,
  SearchMoonPhase,
  SearchSunLongitude,
  SunPosition,
} from "astronomy-engine";
import { Option, pipe } from "effect";
import type { SimpleDate } from "./date.ts";
import { compareDate, jstDateOf, jstInstant } from "./date.ts";
import {
  LUNATION_LOOKBACK_HOURS,
  NEW_MOON_SEARCH_DAYS,
  PAST_NEW_MOON_DAYS,
} from "./search-windows.values.ts";

/** The Sun's apparent ecliptic longitude, in degrees from 0 to 360. */
export const sunLongitude = (instant: number): number =>
  SunPosition(instant).elon;

/** The Moon's ecliptic longitude, in degrees from 0 to 360. */
export const moonLongitude = (instant: number): number =>
  EclipticGeoMoon(instant).lon;

/** A search's answer as an instant, or none where it found nothing. */
const instantOf = (
  time: ReturnType<typeof SearchMoonPhase>
): Option.Option<number> =>
  pipe(
    Option.fromNullishOr(time),
    Option.map((found) => found.ut)
  );

/**
 * The instant, within `limitDays` after `from`, when the Sun reaches `target`.
 * A wide limit lets astronomy-engine step past the first solution, so callers
 * search no further than the next 30° (about 31 days).
 */
export const searchSunLongitude = (
  target: number,
  from: number,
  limitDays: number
): Option.Option<number> =>
  instantOf(SearchSunLongitude(target, from, limitDays));

/** The first new moon at or after `from`. */
const nextNewMoon = (from: number): Option.Option<number> =>
  instantOf(SearchMoonPhase(0, from, NEW_MOON_SEARCH_DAYS));

const newMoonAfter = (newMoon: number): Option.Option<number> =>
  nextNewMoon(newMoon + PAST_NEW_MOON_DAYS);

/** The JST day a lunar month starts on, and the day the next one starts. */
export interface Lunation {
  readonly start: SimpleDate;
  readonly next: SimpleDate;
}

const lunationFrom = (start: number, next: number): Lunation => ({
  next: jstDateOf(next),
  start: jstDateOf(start),
});

/**
 * The lunar month holding the date: the JST day of the new moon on or before
 * it, which a lunisolar calendar counts as the first, and the day of the next.
 * The first new moon after the lookback falls on or before the date, and of
 * the two after it, the first that falls after the date ends the month.
 */
export const lunationContaining = (date: SimpleDate): Option.Option<Lunation> =>
  pipe(
    nextNewMoon(jstInstant(date, -LUNATION_LOOKBACK_HOURS)),
    Option.flatMap((first) =>
      pipe(
        newMoonAfter(first),
        Option.flatMap((second) => {
          if (compareDate(jstDateOf(second), date) > 0) {
            return Option.some(lunationFrom(first, second));
          }
          return pipe(
            newMoonAfter(second),
            Option.map((third) => lunationFrom(second, third))
          );
        })
      )
    )
  );
