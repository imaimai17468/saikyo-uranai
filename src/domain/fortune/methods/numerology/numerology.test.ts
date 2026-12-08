import { describe, expect, it } from "vite-plus/test";
import {
  birthdayNumber,
  lifePathNumber,
  numerologyMethod,
  reduceNumber,
} from "./numerology.ts";

describe(lifePathNumber, () => {
  it.each([
    // 1+9+9+0+0+7+1+5 = 32, then 5
    [{ day: 15, month: 7, year: 1990 }, 5],
    // 2+0+0+0+0+2+2+9 = 15, then 6
    [{ day: 29, month: 2, year: 2000 }, 6],
    [{ day: 29, month: 11, year: 1985 }, 9],
    [{ day: 4, month: 9, year: 1970 }, 3],
    [{ day: 28, month: 1, year: 1994 }, 7],
    // 38, then 11, kept
    [{ day: 9, month: 9, year: 1991 }, 11],
    [{ day: 2, month: 9, year: 2009 }, 22],
    [{ day: 9, month: 9, year: 1950 }, 33],
  ])(
    "should give %o the life path %i when its digits are added",
    (date, number) => {
      expect(lifePathNumber(date)).toBe(number);
    }
  );
});

describe(reduceNumber, () => {
  it.each([
    [44, true, 8],
    [33, true, 33],
    [33, false, 6],
    [7, false, 7],
  ])(
    "should reduce %i to %i when masters are kept is %s",
    (n, keepMaster, reduced) => {
      expect(reduceNumber(n, keepMaster)).toBe(reduced);
    }
  );
});

describe(birthdayNumber, () => {
  it.each([
    [7, 7],
    [11, 11],
    [22, 22],
    [29, 11],
    [31, 4],
  ])(
    "should give day %i the birthday number %i when it is reduced",
    (day, number) => {
      expect(birthdayNumber({ day, month: 1, year: 2000 })).toBe(number);
    }
  );
});

describe(numerologyMethod, () => {
  it.each([
    [{ day: 8, month: 1, year: 1990 }, "lead"],
    [{ day: 29, month: 7, year: 2000 }, "care"],
    [{ day: 1, month: 1, year: 1990 }, "express"],
    [{ day: 29, month: 1, year: 1990 }, "steady"],
    [{ day: 3, month: 1, year: 1990 }, "free"],
    [{ day: 4, month: 1, year: 1990 }, "care"],
    [{ day: 5, month: 1, year: 1990 }, "insight"],
    [{ day: 6, month: 1, year: 1990 }, "lead"],
    [{ day: 7, month: 1, year: 1990 }, "care"],
    [{ day: 9, month: 1, year: 1990 }, "insight"],
    [{ day: 2, month: 1, year: 1990 }, "steady"],
    [{ day: 29, month: 3, year: 1990 }, "care"],
  ])(
    "should give %o the theme %s when its life path is read",
    (date, theme) => {
      expect(numerologyMethod(date).themes).toStrictEqual([theme]);
    }
  );
});
