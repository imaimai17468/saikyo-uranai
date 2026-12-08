/**
 * The ten stems, the twelve branches and the sixty-day cycle (干支), and the
 * solar terms that start a month (節入り).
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
 * at noon JST, and the term's instant is returned for the page to name.
 */
import { Option, pipe } from "effect";
import { sunBoundaryOnDay, sunLongitude } from "./astro.ts";
import type { DayBoundary } from "./astro.ts";
import { diffDays, jstInstant, mod } from "./date.ts";
import type { SimpleDate } from "./date.ts";
import { pick } from "./pick.ts";

export const STEMS: readonly [string, ...string[]] = [
  "甲",
  "乙",
  "丙",
  "丁",
  "戊",
  "己",
  "庚",
  "辛",
  "壬",
  "癸",
];

export const BRANCHES: readonly [string, ...string[]] = [
  "子",
  "丑",
  "寅",
  "卯",
  "辰",
  "巳",
  "午",
  "未",
  "申",
  "酉",
  "戌",
  "亥",
];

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
  readonly label: string;
}

export const ganzhi = (index: number): Ganzhi => {
  const i = mod(index, 60);
  const stem = i % 10;
  const branch = i % 12;
  return {
    branch,
    index: i,
    label: `${pick(STEMS, stem)}${pick(BRANCHES, branch)}`,
    stem,
  };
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
  /** The term that starts a month on this day, where one does. */
  readonly setsuiriToday: Option.Option<DayBoundary>;
}

/** The names of the twelve terms that start a month, from 立春 at 315°. */
const SETSU_NAMES: readonly [string, ...string[]] = [
  "立春",
  "啓蟄",
  "清明",
  "立夏",
  "芒種",
  "小暑",
  "立秋",
  "白露",
  "寒露",
  "立冬",
  "大雪",
  "小寒",
];

/** The name of the term at `longitude` (315° and every 30° after it). */
export const setsuName = (longitude: number): string =>
  pick(SETSU_NAMES, Math.round(mod(longitude - 315, 360) / 30));

/** The months 子 and 丑 that January and February open on belong to the year before. */
const solarYearOf = (date: SimpleDate, monthIndex: number): number =>
  date.year - Number(date.month <= 2 && monthIndex >= 10);

/** The solar month and year of the date, read as a birth at noon JST. */
export const solarMonthOf = (date: SimpleDate): SolarMonth => {
  const longitude = sunLongitude(jstInstant(date, 12));
  const monthIndex = Math.floor(mod(longitude - 315, 360) / 30);
  return {
    monthIndex,
    setsuiriToday: sunBoundaryOnDay(date, 30, 15),
    solarYear: solarYearOf(date, monthIndex),
  };
};

/** Whether the term starting a month on this day is 立春. */
export const isRisshun = (boundary: Option.Option<DayBoundary>): boolean =>
  pipe(
    boundary,
    Option.exists((value) => value.longitude === 315)
  );
