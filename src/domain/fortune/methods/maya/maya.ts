/**
 * The Maya calendar as Dreamspell counts it: the KIN, the solar seal and the
 * galactic tone.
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
 * - The seal is `(KIN − 1) mod 20` and the tone `(KIN − 1) mod 13 + 1`.
 * 2012-12-21 is KIN 207 (青い水晶の手) and 2013-07-26 KIN 164 (黄色い銀河の種).
 */
import { Array } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { diffDays, isLeapYear, mod } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

const ANCHOR: SimpleDate = { day: 26, month: 7, year: 1987 };
const ANCHOR_KIN = 34;

/** The 29 Februaries after `from` and up to `to`, where `from` is not later. */
const leapDaysBetween = (from: SimpleDate, to: SimpleDate): number =>
  Array.length(
    Array.filter(
      Array.range(from.year, to.year),
      (year) =>
        isLeapYear(year) &&
        diffDays(from, { day: 29, month: 2, year }) > 0 &&
        diffDays({ day: 29, month: 2, year }, to) >= 0
    )
  );

/** The 29 Februaries Dreamspell leaves out between the anchor and the date, signed. */
const skippedLeapDays = (date: SimpleDate): number => {
  if (diffDays(ANCHOR, date) >= 0) {
    return leapDaysBetween(ANCHOR, date);
  }
  return -leapDaysBetween(date, ANCHOR);
};

/** The date with 29 February read as 28 February. */
const countedDate = (date: SimpleDate): SimpleDate => {
  if (date.month === 2 && date.day === 29) {
    return { ...date, day: 28 };
  }
  return date;
};

export const kinNumber = (date: SimpleDate): number => {
  const counted = countedDate(date);
  const days = diffDays(ANCHOR, counted) - skippedLeapDays(counted);
  return mod(ANCHOR_KIN - 1 + days, 260) + 1;
};

export const SEALS: readonly [string, ...string[]] = [
  "赤い竜",
  "白い風",
  "青い夜",
  "黄色い種",
  "赤い蛇",
  "白い世界の橋渡し",
  "青い手",
  "黄色い星",
  "赤い月",
  "白い犬",
  "青い猿",
  "黄色い人",
  "赤い空歩く人",
  "白い魔法使い",
  "青い鷲",
  "黄色い戦士",
  "赤い地球",
  "白い鏡",
  "青い嵐",
  "黄色い太陽",
];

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

export interface MayaRaw {
  readonly kin: number;
  readonly seal: number;
  readonly tone: number;
}

export const calcMaya = (date: SimpleDate): MayaRaw => {
  const kin = kinNumber(date);
  return { kin, seal: (kin - 1) % 20, tone: ((kin - 1) % 13) + 1 };
};

export const mayaMethod = (date: SimpleDate): MethodResult => {
  const { kin, seal } = calcMaya(date);
  return {
    headline: `KIN ${kin}`,
    id: "maya",
    themes: [pick(SEAL_THEMES, seal)],
  };
};
