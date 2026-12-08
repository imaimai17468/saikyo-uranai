import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { calcKyusei, honmeiStarNumber, kyuseiMethod, STARS } from "./kyusei.ts";

describe(honmeiStarNumber, () => {
  it.each([
    [2024, "三碧木星"],
    [2025, "二黒土星"],
    [2026, "一白水星"],
    [2000, "九紫火星"],
    [1999, "一白水星"],
    [1990, "一白水星"],
    [1964, "九紫火星"],
    [1900, "一白水星"],
  ])(
    "should give %i the star %s when the year starts at 立春",
    (year, star) => {
      expect(STARS[honmeiStarNumber(year) - 1]).toBe(star);
    }
  );
});

describe(kyuseiMethod, () => {
  it.each([
    // 節分 2024 falls in 2023's year.
    [{ day: 3, month: 2, year: 2024 }, "四緑木星"],
    [{ day: 5, month: 2, year: 2024 }, "三碧木星"],
    // 立春 2024 is at 17:27, after noon, so the day still counts as 2023.
    [{ day: 4, month: 2, year: 2024 }, "四緑木星"],
    [{ day: 15, month: 1, year: 2000 }, "一白水星"],
  ])("should give %o the star %s when read at noon JST", (date, star) => {
    expect(kyuseiMethod(date).headline).toBe(star);
  });
});

describe(calcKyusei, () => {
  it("should give the time of 立春 when the birth day is the day of 立春", () => {
    expect(
      calcKyusei({ day: 4, month: 2, year: 2024 }).risshunTime
    ).toStrictEqual(Option.some("17時27分"));
  });

  it("should give no time when the day starts another month's term", () => {
    expect(
      Option.isNone(calcKyusei({ day: 5, month: 3, year: 2024 }).risshunTime)
    ).toBeTruthy();
  });
});
