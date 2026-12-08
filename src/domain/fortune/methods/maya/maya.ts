/**
 * The Maya calendar as Dreamspell counts it: the KIN and the solar seal.
 *
 * What is sold in Japan as マヤ暦占い is José Argüelles's Dreamspell (the
 * Thirteen Moon calendar), which counts differently from the archaeological
 * Tzolkin under the GMT correlation.
 *
 * - 1987-07-26 is KIN 34, the anchor Dreamspell is commonly counted from.
 * - 29 February is not counted (Dreamspell's 0.0 Hunab Ku), and takes the KIN
 *   of 28 February.
 * - The KIN is the days from the anchor, without 29 February, mod 260, from 1
 *   to 260.
 * - The solar seal is `(KIN − 1) mod 20`, from 赤い竜.
 * 2012-12-21 is KIN 207 and 2013-07-26 KIN 164.
 */
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import {
  compareDate,
  leapYearsThrough,
  mod,
  toDayNumber,
} from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

const ANCHOR: SimpleDate = { day: 26, month: 7, year: 1987 };
const ANCHOR_KIN = 34;

/**
 * The days from 1970-01-01 to the date that Dreamspell counts: every day but
 * 29 February, which takes the count of the 28th.
 */
const countedDays = (date: SimpleDate): number => {
  const before = leapYearsThrough(date.year - 1);
  const leapDayOfYear = leapYearsThrough(date.year) - before;
  const leapDayPassed = Number(
    compareDate(date, { day: 29, month: 2, year: date.year }) >= 0
  );
  return toDayNumber(date) - before - leapDayOfYear * leapDayPassed;
};

export const kinNumber = (date: SimpleDate): number =>
  mod(ANCHOR_KIN - 1 + countedDays(date) - countedDays(ANCHOR), 260) + 1;

/** Each seal's theme, from 赤い竜. */
const SEAL_THEMES: readonly [ThemeKey, ...ThemeKey[]] = [
  "care",
  "express",
  "insight",
  "steady",
  "lead",
  "care",
  "steady",
  "express",
  "free",
  "care",
  "express",
  "insight",
  "free",
  "care",
  "insight",
  "lead",
  "steady",
  "insight",
  "free",
  "lead",
];

/** The solar seal, 0 for 赤い竜 to 19 for 黄色い太陽, and the galactic tone, 1 to 13. */
export interface MayaSign {
  readonly seal: number;
  readonly tone: number;
}

export const mayaSignOf = (date: SimpleDate): MayaSign => {
  const kin = kinNumber(date);
  return { seal: (kin - 1) % 20, tone: ((kin - 1) % 13) + 1 };
};

export const mayaMethod = (date: SimpleDate): MethodResult => ({
  themes: [pick(SEAL_THEMES, mayaSignOf(date).seal)],
});
