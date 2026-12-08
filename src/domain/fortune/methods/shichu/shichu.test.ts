import { describe, expect, it } from "vite-plus/test";
import type { Ganzhi } from "@/domain/fortune/core/ganzhi.ts";
import { calcShichu } from "./shichu.ts";

const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";

const labelOf = (pillar: Ganzhi): string =>
  `${STEMS.charAt(pillar.stem)}${BRANCHES.charAt(pillar.branch)}`;

const pillarsOf = (raw: ReturnType<typeof calcShichu>): readonly string[] => [
  labelOf(raw.year),
  labelOf(raw.month),
  labelOf(raw.day),
];

describe(calcShichu, () => {
  it.each([
    // Before 立春, so the year is 1999.
    [{ day: 1, month: 1, year: 2000 }, ["己卯", "丙子", "戊午"]],
    [{ day: 5, month: 2, year: 1984 }, ["甲子", "丙寅", "己巳"]],
    // 立春 2024 is at 17:27, after noon.
    [{ day: 4, month: 2, year: 2024 }, ["癸卯", "乙丑", "戊戌"]],
    [{ day: 5, month: 2, year: 2024 }, ["甲辰", "丙寅", "己亥"]],
    // 啓蟄 2024 falls on 3 March 5th.
    [{ day: 4, month: 3, year: 2024 }, ["甲辰", "丙寅", "丁卯"]],
    [{ day: 6, month: 3, year: 2024 }, ["甲辰", "丁卯", "己巳"]],
  ])("should give %o the pillars %o when read at noon JST", (date, pillars) => {
    expect(pillarsOf(calcShichu(date))).toStrictEqual(pillars);
  });

  it("should count six elements when the three pillars are read", () => {
    expect(
      calcShichu({ day: 15, month: 7, year: 1990 }).elementCounts.reduce(
        (a, b) => a + b,
        0
      )
    ).toBe(6);
  });
});
