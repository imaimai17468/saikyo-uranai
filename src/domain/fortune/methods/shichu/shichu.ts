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
 * The reading takes the day stem and the balance of the five elements among
 * the six characters of the three pillars.
 */
import { Array, pipe } from "effect";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import {
  BRANCH_ELEMENTS,
  dayGanzhi,
  ganzhi,
  ganzhiIndexOf,
  solarMonthOf,
  stemElement,
} from "@/domain/fortune/core/ganzhi.ts";
import type { Ganzhi } from "@/domain/fortune/core/ganzhi.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { MethodResult, ThemeKey } from "@/domain/fortune/types.ts";

export interface ShichuRaw {
  readonly year: Ganzhi;
  readonly month: Ganzhi;
  readonly day: Ganzhi;
  /** The count of each element (木火土金水) among the six characters. */
  readonly elementCounts: readonly number[];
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
  const firstMonthStem = (year.stem % 5) * 2 + 2;
  const month = ganzhi(
    ganzhiIndexOf(
      (firstMonthStem + solar.monthIndex) % 10,
      (2 + solar.monthIndex) % 12
    )
  );
  const day = dayGanzhi(date);
  return {
    day,
    elementCounts: elementCountsOf([year, month, day]),
    month,
    year,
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

export const shichuMethod = (date: SimpleDate): MethodResult => ({
  themes: [pick(DAY_STEM_THEMES, dayGanzhi(date).stem)],
});
