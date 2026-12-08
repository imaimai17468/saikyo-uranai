/**
 * The ten stems, the twelve branches and the sixty-day cycle (干支), and the
 * solar month a date falls in.
 *
 * - A day's pair counts on from 1900-01-01, which is 甲戌 (index 10 from
 *   0). 1949-10-01 is 甲子 and 2000-01-01 is 戊午, as perpetual calendars give.
 * - A calendar year's pair (from 1 January) is `(year - 4) mod 60`, so 1984 is
 *   甲子.
 * - The year of the Four Pillars and of the Nine Star Ki starts at 立春 (the Sun
 *   at 315°), and each month at the next 節, 30° on, so 寅 is the month from
 *   立春.
 *
 * The input has no birth time, so a day the term starts on is read as a birth
 * at noon JST.
 */
import { sunLongitude } from "./astro.ts";
import { diffDays, jstInstant, mod } from "./date.ts";
import type { SimpleDate } from "./date.ts";

/** A stem's element: 甲乙 wood, 丙丁 fire, 戊己 earth, 庚辛 metal, 壬癸 water. */
export const stemElement = (stem: number): number => Math.floor(stem / 2);

/** Each branch's element, from 子: 寅卯 wood, 巳午 fire, 申酉 metal, 亥子 water, the rest earth. */
export const BRANCH_ELEMENTS: readonly [number, ...number[]] = [
  4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4,
];

/** One of the sixty pairs, from 0 for 甲子 to 59 for 癸亥. */
export interface Ganzhi {
  readonly index: number;
  readonly stem: number;
  readonly branch: number;
}

export const ganzhi = (index: number): Ganzhi => {
  const i = mod(index, 60);
  const stem = i % 10;
  const branch = i % 12;
  return { branch, index: i, stem };
};

/**
 * The index of the pair a stem and a branch make. The cycle pairs a stem only
 * with a branch of the same parity, and `6 * stem - 5 * branch` is that pair's
 * index modulo 60.
 */
export const ganzhiIndexOf = (stem: number, branch: number): number =>
  mod(6 * stem - 5 * branch, 60);

const DAY_ANCHOR: SimpleDate = { day: 1, month: 1, year: 1900 };
/** 1900-01-01 is 甲戌. */
const DAY_ANCHOR_INDEX = 10;

export const dayGanzhi = (date: SimpleDate): Ganzhi =>
  ganzhi(diffDays(DAY_ANCHOR, date) + DAY_ANCHOR_INDEX);

/** The pair of the calendar year that starts on 1 January. */
export const calendarYearGanzhi = (year: number): Ganzhi => ganzhi(year - 4);

export interface SolarMonth {
  /** The year counted from 立春, so a birth before it falls in the year before. */
  readonly solarYear: number;
  /** The month counted from 立春: 0 is 寅 and 11 is 丑. */
  readonly monthIndex: number;
}

/** The solar months 子 and 丑, which close a solar year. */
const CLOSING_MONTH_INDEXES: ReadonlySet<number> = new Set([10, 11]);

/** The calendar months in which 子 and 丑 still belong to the year before. */
const MONTHS_BEFORE_RISSHUN: ReadonlySet<number> = new Set([1, 2]);

/**
 * The months 子 and 丑 (from 大雪 in December to 立春) belong to the year
 * before where they fall in January or February.
 */
const solarYearOf = (date: SimpleDate, monthIndex: number): number =>
  date.year -
  Number(
    CLOSING_MONTH_INDEXES.has(monthIndex) &&
      MONTHS_BEFORE_RISSHUN.has(date.month)
  );

/** The solar month and year of the date, read as a birth at noon JST. */
export const solarMonthOf = (date: SimpleDate): SolarMonth => {
  const longitude = sunLongitude(jstInstant(date, 12));
  const monthIndex = Math.floor(mod(longitude - 315, 360) / 30);
  return { monthIndex, solarYear: solarYearOf(date, monthIndex) };
};
