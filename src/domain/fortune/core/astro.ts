/**
 * The Sun's and the Moon's positions, the new moons and the solar terms.
 *
 * astronomy-engine (MIT License, Don Cross) does the astronomy: VSOP87 and
 * NOVAS, accurate to arc seconds for the Sun and to minutes for a new moon.
 * https://github.com/cosinekitty/astronomy
 *
 * An instant is a number of days of Universal Time since 2000-01-01T12:00Z,
 * the unit astronomy-engine takes in place of a `Date` (`jstInstant` in
 * `date.ts` builds one). The input carries no birth time, so a boundary is
 * judged by whether its instant falls between 0:00 and 24:00 JST of the day.
 */
import {
  EclipticGeoMoon,
  SearchMoonPhase,
  SearchSunLongitude,
  SunPosition,
} from "astronomy-engine";
import { Option, pipe } from "effect";
import type { SimpleDate } from "./date.ts";
import { addDays, jstDateOf, jstInstant, mod, toDayNumber } from "./date.ts";

/** The Sun's apparent ecliptic longitude, in degrees from 0 to 360. */
export const sunLongitude = (instant: number): number =>
  mod(SunPosition(instant).elon, 360);

/** The Moon's ecliptic longitude, in degrees from 0 to 360. */
export const moonLongitude = (instant: number): number =>
  mod(EclipticGeoMoon(instant).lon, 360);

/** A longitude the Sun crosses, and the instant it does. */
export interface DayBoundary {
  readonly longitude: number;
  readonly instant: number;
}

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
  instantOf(SearchSunLongitude(mod(target, 360), from, limitDays));

/**
 * The boundary at `offset + step * k` degrees the Sun crosses during the JST
 * day, where there is one. The solar terms that start a month (立春 at 315°
 * and every 30° after it) take `step` 30 and `offset` 15, and the signs of the
 * zodiac take `step` 30 and `offset` 0.
 */
export const sunBoundaryOnDay = (
  date: SimpleDate,
  step: number,
  offset: number
): Option.Option<DayBoundary> => {
  const start = jstInstant(date, 0);
  const atStart = sunLongitude(start);
  const atEnd = sunLongitude(jstInstant(date, 24));
  const unwrappedEnd = atEnd + 360 * Number(atEnd < atStart);
  const boundary = offset + step * (Math.floor((atStart - offset) / step) + 1);
  return pipe(
    Option.liftPredicate(boundary, (value) => value <= unwrappedEnd),
    Option.flatMap((value) =>
      pipe(
        searchSunLongitude(value, start, 2),
        Option.map((instant) => ({ instant, longitude: mod(value, 360) }))
      )
    )
  );
};

/** The first new moon at or after `from`. */
const nextNewMoon = (from: number): Option.Option<number> =>
  instantOf(SearchMoonPhase(0, from, 40));

/** The JST day a lunar month starts on, and the day the next one starts. */
export interface Lunation {
  readonly start: SimpleDate;
  readonly next: SimpleDate;
}

const MAX_NEW_MOONS_TO_SCAN = 4;

const scanLunations = (
  date: SimpleDate,
  from: number,
  previous: Option.Option<SimpleDate>,
  remaining: number
): Option.Option<Lunation> =>
  pipe(
    Option.liftPredicate(remaining, (count) => count > 0),
    Option.flatMap(() => nextNewMoon(from)),
    Option.flatMap((newMoon) => {
      const newMoonDate = jstDateOf(newMoon);
      if (toDayNumber(newMoonDate) > toDayNumber(date)) {
        return pipe(
          previous,
          Option.map((start) => ({ next: newMoonDate, start }))
        );
      }
      return scanLunations(
        date,
        newMoon + 1,
        Option.some(newMoonDate),
        remaining - 1
      );
    })
  );

/**
 * The lunar month holding the date: the JST day of the new moon on or before
 * it, which a lunisolar calendar counts as the first, and the day of the next.
 */
export const lunationContaining = (date: SimpleDate): Option.Option<Lunation> =>
  scanLunations(
    date,
    jstInstant(addDays(date, -32), 0),
    Option.none(),
    MAX_NEW_MOONS_TO_SCAN
  );
