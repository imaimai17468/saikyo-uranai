/**
 * Western astrology: the Sun sign, the Sun's apparent longitude in twelve 30°
 * signs from 0° (Aries). A sign's first day moves by a day from year to year,
 * so the sign comes from the longitude rather than from a fixed table of
 * dates. With no birth time the birth is read as noon JST.
 */
import { moonLongitude, sunLongitude } from "@/domain/fortune/core/astro.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { jstInstant } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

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

/** The Sun sign of the date, 0 for Aries to 11 for Pisces. */
export const sunSignOf = (date: SimpleDate): number =>
  Math.floor(sunLongitude(jstInstant(date, 12)) / 30);

/**
 * The Moon sign at noon JST, 0 for Aries to 11 for Pisces. The Moon moves
 * about 13° a day, so a birth far from noon may fall in the sign beside it.
 */
export const moonSignOf = (date: SimpleDate): number =>
  Math.floor(moonLongitude(jstInstant(date, 12)) / 30);

export const westernMethod = (date: SimpleDate): MethodResult => ({
  themes: [pick(SIGN_THEMES, sunSignOf(date))],
});
