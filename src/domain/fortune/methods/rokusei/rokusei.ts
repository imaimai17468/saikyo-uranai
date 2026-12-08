/**
 * The six destiny stars (土星・金星・火星・天王星・木星・水星).
 *
 * 「六星占術」 is a registered trademark of the 細木数子 office, so this app
 * does not use the name, the twelve-year cycle's own names or its texts. It
 * uses the calculation commonly published, which agrees with "destiny number
 * − 1 + birth day = star number".
 * - The star number is the index of the birth day's pair, 甲子 being 1 and 癸亥
 *   60. 1912-02-03 gives destiny number 44 − 1 + 3 = 46, and its day is 己酉,
 *   the 46th.
 * - Star numbers 1–10 are 土星, 11–20 金星, 21–30 火星, 31–40 天王星, 41–50
 *   木星 and 51–60 水星 (one per ten-day cycle, whose void branches are 戌亥,
 *   申酉, 午未, 辰巳, 寅卯 and 子丑).
 * - Plus or minus: plus where the birth year's branch (counted from 1 January)
 *   is 子寅辰午申戌, minus for 丑卯巳未酉亥.
 * - The three cautious years (commonly called 大殺界): the centre is the first
 *   void branch for plus and the second for minus, with a year on either side;
 *   土星+ gives 酉戌亥 and 土星− 戌亥子.
 * - Someone born in a year of the centre branch is also said to carry the
 *   paired star (commonly called 霊合星).
 */
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { mod } from "@/domain/fortune/core/date.ts";
import { calendarYearGanzhi, dayGanzhi } from "@/domain/fortune/core/ganzhi.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

const ROKUSEI_STARS: readonly [string, ...string[]] = [
  "土星",
  "金星",
  "火星",
  "天王星",
  "木星",
  "水星",
];

/** Each star's theme, from 土星. */
const STAR_THEMES: readonly [ThemeKey, ...ThemeKey[]] = [
  "steady",
  "free",
  "express",
  "care",
  "steady",
  "lead",
];

export interface RokuseiRaw {
  readonly starNumber: number;
  readonly star: number;
  readonly plus: boolean;
  /** The branches of the three cautious years: before, centre, after. */
  readonly cautionBranches: readonly [number, number, number];
  readonly doubleStar: boolean;
}

export const calcRokusei = (date: SimpleDate): RokuseiRaw => {
  const starNumber = dayGanzhi(date).index + 1;
  const star = Math.floor((starNumber - 1) / 10);
  const yearBranch = calendarYearGanzhi(date.year).branch;
  const plus = yearBranch % 2 === 0;
  // The first void branch: 戌 (10) for 土星, then 申, 午, 辰, 寅 and 子.
  const centre = mod(10 - 2 * star + Number(!plus), 12);
  return {
    cautionBranches: [mod(centre - 1, 12), centre, mod(centre + 1, 12)],
    doubleStar: yearBranch === centre,
    plus,
    star,
    starNumber,
  };
};

export interface CautionPeriod {
  readonly from: number;
  readonly to: number;
  readonly inProgress: boolean;
}

/**
 * The three cautious years that are under way in `todayYear` or start after
 * it: the first year from two years back whose branch opens them.
 */
export const nextCautionPeriod = (
  raw: RokuseiRaw,
  todayYear: number
): CautionPeriod => {
  const earliest = todayYear - 2;
  const from =
    earliest +
    mod(raw.cautionBranches[0] - calendarYearGanzhi(earliest).branch, 12);
  return { from, inProgress: from <= todayYear, to: from + 2 };
};

const polarityMark = (plus: boolean): string => {
  if (plus) {
    return "＋";
  }
  return "−";
};

export const rokuseiMethod = (date: SimpleDate): MethodResult => {
  const raw = calcRokusei(date);
  return {
    headline: `${pick(ROKUSEI_STARS, raw.star)}${polarityMark(raw.plus)}`,
    id: "rokusei",
    themes: [pick(STAR_THEMES, raw.star)],
  };
};
