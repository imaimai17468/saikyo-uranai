/**
 * Four Pillars of Destiny with three pillars (year, month, day); with no birth
 * time there is no hour pillar.
 *
 * - Year: starts at 立春, and is `(year − 4) mod 60` in the cycle, 1984 being 甲子.
 * - Month: starts at each 節 from 立春, which opens 寅. Its stem follows the
 *   五虎遁 rule: a year of 甲 or 己 opens on 丙寅, 乙 or 庚 on 戊寅, 丙 or 辛 on
 *   庚寅, 丁 or 壬 on 壬寅, and 戊 or 癸 on 甲寅, then counts on by month.
 * - Day: the day's pair (`core/ganzhi.ts`), with the day starting at midnight
 *   (some schools start it at 23:00).
 * - Ten Gods (通変星): how another stem stands to the day stem, by whether
 *   their elements are the same, one feeds or controls the other, and whether
 *   their polarities match. Same element: 比肩 (same polarity) or 劫財. The day
 *   stem feeds it: 食神 or 傷官. It controls it: 偏財 or 正財. It controls the
 *   day stem: 偏官 or 正官. It feeds the day stem: 偏印 or 印綬.
 * - Central star: the Ten God of the main hidden stem of the month branch.
 * - The ten-year luck cycles turn forwards or backwards by sex, which this app
 *   does not take, so they are not computed.
 */
import { Array, Option, pipe } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { formatJstTime } from "@/domain/fortune/core/date.ts";
import {
  BRANCH_ELEMENTS,
  dayGanzhi,
  ganzhi,
  ganzhiIndexOf,
  setsuName,
  solarMonthOf,
  stemElement,
  STEMS,
} from "@/domain/fortune/core/ganzhi.ts";
import type { Ganzhi } from "@/domain/fortune/core/ganzhi.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

export const TSUHEN: readonly [string, ...string[]] = [
  "比肩",
  "劫財",
  "食神",
  "傷官",
  "偏財",
  "正財",
  "偏官",
  "正官",
  "偏印",
  "印綬",
];

/** The Ten God of `otherStem` seen from `dayStem`. */
export const tsuhenOf = (dayStem: number, otherStem: number): string => {
  const relation = (stemElement(otherStem) - stemElement(dayStem) + 5) % 5;
  const differs = Number(dayStem % 2 !== otherStem % 2);
  return pick(TSUHEN, relation * 2 + differs);
};

/** The main hidden stem of each branch from 子: 癸 己 甲 乙 戊 丙 丁 己 庚 辛 戊 壬. */
const BRANCH_MAIN_STEM: readonly [number, ...number[]] = [
  9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8,
];

/** The term that starts a month on the birth day, and its time. */
export interface Setsuiri {
  readonly name: string;
  readonly time: string;
}

export interface ShichuRaw {
  readonly year: Ganzhi;
  readonly month: Ganzhi;
  readonly day: Ganzhi;
  readonly yearTsuhen: string;
  readonly monthTsuhen: string;
  readonly centerTsuhen: string;
  /** The count of each element (木火土金水) among the six characters. */
  readonly elementCounts: readonly number[];
  readonly setsuiri: Option.Option<Setsuiri>;
}

const elementCountsOf = (pillars: readonly Ganzhi[]): readonly number[] => {
  const elements = pipe(
    pillars,
    Array.flatMap((pillar) => [
      stemElement(pillar.stem),
      pick(BRANCH_ELEMENTS, pillar.branch),
    ])
  );
  return Array.makeBy(5, (element) =>
    Array.length(
      pipe(
        elements,
        Array.filter((value) => value === element)
      )
    )
  );
};

export const calcShichu = (date: SimpleDate): ShichuRaw => {
  const solar = solarMonthOf(date);
  const year = ganzhi(solar.solarYear - 4);
  const firstMonthStem = ((year.stem % 5) * 2 + 2) % 10;
  const month = ganzhi(
    ganzhiIndexOf(
      (firstMonthStem + solar.monthIndex) % 10,
      (2 + solar.monthIndex) % 12
    )
  );
  const day = dayGanzhi(date);
  return {
    centerTsuhen: tsuhenOf(day.stem, pick(BRANCH_MAIN_STEM, month.branch)),
    day,
    elementCounts: elementCountsOf([year, month, day]),
    month,
    monthTsuhen: tsuhenOf(day.stem, month.stem),
    setsuiri: pipe(
      solar.setsuiriToday,
      Option.map((boundary) => ({
        name: setsuName(boundary.longitude),
        time: formatJstTime(boundary.instant),
      }))
    ),
    year,
    yearTsuhen: tsuhenOf(day.stem, year.stem),
  };
};

/** Each day stem's theme, from 甲. */
const DAY_STEM_THEMES: readonly [ThemeKey, ...ThemeKey[]] = [
  "lead",
  "care",
  "express",
  "care",
  "steady",
  "steady",
  "lead",
  "express",
  "free",
  "insight",
];

/** The image each day stem is likened to, from 甲. */
const DAY_STEM_IMAGES: readonly [string, ...string[]] = [
  "大樹",
  "草花",
  "太陽",
  "灯火",
  "山",
  "田畑",
  "鋼",
  "宝石",
  "大海",
  "雨露",
];

export const shichuMethod = (date: SimpleDate): MethodResult => {
  const { day } = calcShichu(date);
  return {
    headline: `日干 ${pick(STEMS, day.stem)}（${pick(DAY_STEM_IMAGES, day.stem)}）`,
    id: "shichu",
    themes: [pick(DAY_STEM_THEMES, day.stem)],
  };
};
