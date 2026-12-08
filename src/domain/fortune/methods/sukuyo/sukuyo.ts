/**
 * Sukuyō astrology: the lunar mansion of birth (本命宿) among the 27.
 *
 * As the Sukuyō sutra assigns them, and as the 二十七宿 table of the National
 * Astronomical Observatory of Japan's 暦Wiki gives:
 * 1. The date is read in the lunisolar calendar (`core/lunar-calendar.ts`).
 * 2. The first day of each lunar month has a fixed mansion: 室 for the first
 *    month, then 奎, 胃, 畢, 参, 鬼, 張, 角, 氐, 心, 斗 and 虚 for the twelfth.
 * 3. Each later day moves one mansion on, in the order of the 27 (the 28
 *    without 牛). The fifteenth of the eighth month is 角 plus 14, 婁, as 暦Wiki
 *    gives.
 * 4. A leap month takes the assignment of the month whose name it shares.
 */
import { Option, pipe } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { toLunarDate } from "@/domain/fortune/core/lunar-calendar.ts";
import type { LunarDate } from "@/domain/fortune/core/lunar-calendar.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

/** The 27 mansions from 角, without 牛. */
export const SHUKU: readonly [string, ...string[]] = [
  "角",
  "亢",
  "氐",
  "房",
  "心",
  "尾",
  "箕",
  "斗",
  "女",
  "虚",
  "危",
  "室",
  "壁",
  "奎",
  "婁",
  "胃",
  "昴",
  "畢",
  "觜",
  "参",
  "井",
  "鬼",
  "柳",
  "星",
  "張",
  "翼",
  "軫",
];

/** The index in `SHUKU` of each month's first day, from the first month. */
const FIRST_DAY_INDEX: readonly [number, ...number[]] = [
  11, 13, 15, 17, 19, 21, 24, 0, 2, 4, 7, 9,
];

/** Each mansion's theme, in the order of `SHUKU`. */
const SHUKU_THEMES: readonly [ThemeKey, ...ThemeKey[]] = [
  "express",
  "lead",
  "steady",
  "care",
  "insight",
  "steady",
  "free",
  "lead",
  "steady",
  "insight",
  "free",
  "lead",
  "care",
  "insight",
  "care",
  "lead",
  "insight",
  "steady",
  "express",
  "free",
  "insight",
  "free",
  "express",
  "lead",
  "express",
  "free",
  "care",
];

export const shukuIndexOf = (lunar: LunarDate): number =>
  (pick(FIRST_DAY_INDEX, lunar.month - 1) + lunar.day - 1) % 27;

export interface SukuyoRaw {
  readonly lunar: LunarDate;
  readonly shuku: string;
}

export const calcSukuyo = (date: SimpleDate): Option.Option<SukuyoRaw> =>
  pipe(
    toLunarDate(date),
    Option.map((lunar) => ({ lunar, shuku: pick(SHUKU, shukuIndexOf(lunar)) }))
  );

export const sukuyoMethod = (date: SimpleDate): Option.Option<MethodResult> =>
  pipe(
    toLunarDate(date),
    Option.map((lunar): MethodResult => {
      const index = shukuIndexOf(lunar);
      return {
        headline: `${pick(SHUKU, index)}宿`,
        id: "sukuyo",
        themes: [pick(SHUKU_THEMES, index)],
      };
    })
  );
