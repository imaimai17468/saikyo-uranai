import { Option, pipe } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { calcShichu, shichuMethod, TSUHEN, tsuhenOf } from "./shichu.ts";

const pillarsOf = (raw: ReturnType<typeof calcShichu>): readonly string[] => [
  raw.year.label,
  raw.month.label,
  raw.day.label,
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

  it("should name 立春 when the birth day is the day of 立春", () => {
    expect(
      pipe(
        calcShichu({ day: 4, month: 2, year: 2024 }).setsuiri,
        Option.map((s) => s.name)
      )
    ).toStrictEqual(Option.some("立春"));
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

describe(tsuhenOf, () => {
  it("should give 比肩 to 印綬 in order when the day stem is 甲", () => {
    expect(
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((stem) => tsuhenOf(0, stem))
    ).toStrictEqual([...TSUHEN]);
  });

  it.each([
    [0, "偏財"],
    [3, "正官"],
    [9, "傷官"],
  ])("should give stem %i the god %s when the day stem is 庚", (stem, god) => {
    expect(tsuhenOf(6, stem)).toBe(god);
  });
});

describe(shichuMethod, () => {
  it("should head the result with the day stem when the date is read", () => {
    expect(shichuMethod({ day: 1, month: 1, year: 2000 }).headline).toBe(
      "日干 戊（山）"
    );
  });
});
