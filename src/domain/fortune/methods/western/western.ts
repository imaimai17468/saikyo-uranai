/**
 * Western astrology: the Sun sign and the Moon sign.
 *
 * - Sun sign: the Sun's apparent longitude in twelve 30° signs from 0° (Aries).
 *   A sign's first day moves by a day from year to year, so the sign comes
 *   from the longitude rather than from a fixed table of dates. With no birth
 *   time the birth is read as noon JST, and a day the Sun changes sign on
 *   names the sign it moves into and when.
 * - Moon sign: the Moon moves about 13° a day, so this gives the signs it
 *   passes through from 0:00 to 24:00 JST, one or two.
 */
import { Option, pipe } from "effect";
import {
  moonLongitude,
  sunBoundaryOnDay,
  sunLongitude,
} from "@/domain/fortune/core/astro.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { formatJstTime, jstInstant } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

const SIGNS: readonly [string, ...string[]] = [
  "牡羊座",
  "牡牛座",
  "双子座",
  "蟹座",
  "獅子座",
  "乙女座",
  "天秤座",
  "蠍座",
  "射手座",
  "山羊座",
  "水瓶座",
  "魚座",
];

/** Each sign's theme, from Aries. */
const SIGN_THEMES: readonly [ThemeKey, ...ThemeKey[]] = [
  "lead",
  "steady",
  "free",
  "care",
  "express",
  "steady",
  "care",
  "insight",
  "free",
  "steady",
  "free",
  "care",
];

const signOf = (longitude: number): number => Math.floor(longitude / 30) % 12;

/** The sign the Sun moves into on the birth day, and when. */
export interface SunCusp {
  readonly to: number;
  readonly time: string;
}

export interface WesternRaw {
  readonly sun: number;
  readonly sunCusp: Option.Option<SunCusp>;
  /** The Moon's signs at 0:00 and at 24:00, one where they agree. */
  readonly moon: readonly [number, ...number[]];
}

const moonSignsOf = (date: SimpleDate): readonly [number, ...number[]] => {
  const atStart = signOf(moonLongitude(jstInstant(date, 0)));
  const atEnd = signOf(moonLongitude(jstInstant(date, 24)));
  if (atStart === atEnd) {
    return [atStart];
  }
  return [atStart, atEnd];
};

export const calcWestern = (date: SimpleDate): WesternRaw => ({
  moon: moonSignsOf(date),
  sun: signOf(sunLongitude(jstInstant(date, 12))),
  sunCusp: pipe(
    sunBoundaryOnDay(date, 30, 0),
    Option.map((boundary) => ({
      time: formatJstTime(boundary.instant),
      to: signOf(boundary.longitude + 0.5),
    }))
  ),
});

export const westernMethod = (date: SimpleDate): MethodResult => {
  const { sun } = calcWestern(date);
  return {
    headline: pick(SIGNS, sun),
    id: "western",
    themes: [pick(SIGN_THEMES, sun)],
  };
};
