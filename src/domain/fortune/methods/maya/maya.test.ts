import { describe, expect, it } from "vite-plus/test";
import { calcMaya, kinNumber, mayaMethod, SEALS } from "./maya.ts";

describe(kinNumber, () => {
  it.each([
    [{ day: 26, month: 7, year: 1987 }, 34],
    [{ day: 21, month: 12, year: 2012 }, 207],
    [{ day: 26, month: 7, year: 2013 }, 164],
    [{ day: 26, month: 7, year: 1986 }, 189],
    // Three years back, with no 29 February in between.
    [{ day: 26, month: 7, year: 1984 }, 239],
    // Back across 29 February 1984, which Dreamspell does not count.
    [{ day: 28, month: 2, year: 1984 }, 91],
  ])("should give %o KIN %i when counted from the anchor", (date, kin) => {
    expect(kinNumber(date)).toBe(kin);
  });

  it("should give 29 February the KIN of 28 February when the year is a leap year", () => {
    expect(kinNumber({ day: 29, month: 2, year: 2024 })).toBe(
      kinNumber({ day: 28, month: 2, year: 2024 })
    );
  });

  it("should give 1 March the KIN after 28 February when the year is a leap year", () => {
    expect(kinNumber({ day: 1, month: 3, year: 2024 })).toBe(
      (kinNumber({ day: 28, month: 2, year: 2024 }) % 260) + 1
    );
  });
});

describe(calcMaya, () => {
  it("should give 2012-12-21 the seal 青い手 when its KIN is read", () => {
    expect(SEALS[calcMaya({ day: 21, month: 12, year: 2012 }).seal]).toBe(
      "青い手"
    );
  });

  it("should give 2012-12-21 the tone 12 when its KIN is read", () => {
    expect(calcMaya({ day: 21, month: 12, year: 2012 }).tone).toBe(12);
  });
});

describe(mayaMethod, () => {
  it("should head the result with the KIN when the date is read", () => {
    expect(mayaMethod({ day: 26, month: 7, year: 1987 }).headline).toBe(
      "KIN 34"
    );
  });
});
