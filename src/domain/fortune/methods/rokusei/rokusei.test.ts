import { describe, expect, it } from "vite-plus/test";
import { calcRokusei, nextCautionPeriod } from "./rokusei.ts";

describe(calcRokusei, () => {
  it.each([
    // Star number 46 (己酉) is 木星, and 1912 is a 子 year, so 木星+: 丑寅卯.
    [
      { day: 3, month: 2, year: 1912 },
      { cautionStart: 1, star: 4 },
    ],
    // Star number 10 is 土星, and 1993 is a 酉 year, so 土星−: 戌亥子.
    [
      { day: 20, month: 8, year: 1993 },
      { cautionStart: 10, star: 0 },
    ],
    // Before 節分 the calendar year still decides: 1985 is 丑, so 木星−: 寅卯辰.
    [
      { day: 10, month: 1, year: 1985 },
      { cautionStart: 2, star: 4 },
    ],
  ])("should give %o the star and cautious years %o when read", (date, raw) => {
    expect(calcRokusei(date)).toStrictEqual(raw);
  });
});

describe(nextCautionPeriod, () => {
  it.each([
    [2026, { from: 2030, to: 2032 }],
    [2031, { from: 2030, to: 2032 }],
    [2032, { from: 2030, to: 2032 }],
    [2033, { from: 2042, to: 2044 }],
  ])("should give the period %o when 土星− looks from %i", (year, period) => {
    expect(
      nextCautionPeriod(calcRokusei({ day: 20, month: 8, year: 1993 }), year)
    ).toStrictEqual(period);
  });
});
