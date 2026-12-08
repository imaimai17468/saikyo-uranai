import { describe, expect, it } from "vite-plus/test";
import { BRANCHES } from "@/domain/fortune/core/ganzhi.ts";
import { calcRokusei, nextCautionPeriod, rokuseiMethod } from "./rokusei.ts";

describe(calcRokusei, () => {
  it("should give 1912-02-03 the star number 46 when its day pair is counted", () => {
    expect(calcRokusei({ day: 3, month: 2, year: 1912 }).starNumber).toBe(46);
  });

  it("should give 1993-08-20 the cautious years 戌亥子 when it is 土星−", () => {
    expect(
      calcRokusei({ day: 20, month: 8, year: 1993 }).cautionBranches.map(
        (b) => BRANCHES[b]
      )
    ).toStrictEqual(["戌", "亥", "子"]);
  });

  it("should take the calendar year's branch when the birth is before 節分", () => {
    expect(calcRokusei({ day: 10, month: 1, year: 1985 }).plus).toBeFalsy();
  });

  // 1970-02-13 is 甲子 (star 1, 土星), and 1970 is a 戌 year: the centre of 土星+.
  it("should carry the paired star when the birth year is the centre branch", () => {
    expect(
      calcRokusei({ day: 13, month: 2, year: 1970 }).doubleStar
    ).toBeTruthy();
  });
});

describe(rokuseiMethod, () => {
  it.each([
    [{ day: 3, month: 2, year: 1912 }, "木星＋"],
    [{ day: 20, month: 8, year: 1993 }, "土星−"],
  ])("should give %o the star %s when read", (date, star) => {
    expect(rokuseiMethod(date).headline).toBe(star);
  });
});

describe(nextCautionPeriod, () => {
  it.each([
    [2026, { from: 2030, inProgress: false, to: 2032 }],
    [2031, { from: 2030, inProgress: true, to: 2032 }],
    [2032, { from: 2030, inProgress: true, to: 2032 }],
  ])("should give the period %o when 土星− looks from %i", (year, period) => {
    expect(
      nextCautionPeriod(calcRokusei({ day: 20, month: 8, year: 1993 }), year)
    ).toStrictEqual(period);
  });
});
