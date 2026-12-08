import { Array, Option } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { searchSunLongitude } from "./astro.ts";
import {
  addDays,
  formatIsoDate,
  fromDayNumber,
  leapYearsThrough,
  isValidDate,
  jstDateOf,
  jstInstant,
  jstDateOfEpochMillis,
  parseIsoDate,
  toDayNumber,
} from "./date.ts";
import {
  calendarYearGanzhi,
  dayGanzhi,
  ganzhiIndexOf,
  solarMonthOf,
} from "./ganzhi.ts";
import type { Ganzhi } from "./ganzhi.ts";
import { monthOfChuki, toLunarDate } from "./lunar-calendar.ts";

const STEMS = "甲乙丙丁戊己庚辛壬癸";
const BRANCHES = "子丑寅卯辰巳午未申酉戌亥";

const labelOf = (pair: Ganzhi): string =>
  `${STEMS.charAt(pair.stem)}${BRANCHES.charAt(pair.branch)}`;

describe(toDayNumber, () => {
  it.each([
    [{ day: 1, month: 1, year: 1970 }, 0],
    [{ day: 1, month: 1, year: 2000 }, 10_957],
    [{ day: 29, month: 2, year: 2024 }, 19_782],
    [{ day: 1, month: 1, year: 1900 }, -25_567],
  ])("should count %o as day %i when counted from 1970-01-01", (date, days) => {
    expect(toDayNumber(date)).toBe(days);
  });

  it("should give back the same date when a day number is turned back into a date", () => {
    expect(
      fromDayNumber(toDayNumber({ day: 31, month: 12, year: 1899 }))
    ).toStrictEqual({
      day: 31,
      month: 12,
      year: 1899,
    });
  });
});

describe(leapYearsThrough, () => {
  it.each([
    // 2000 is a leap year, as every fourth century is.
    [2000, 1999, 1],
    // 1900 is not, as the other centuries are not.
    [1900, 1899, 0],
    [2024, 2023, 1],
    [2023, 2022, 0],
  ])(
    "should count %i's leap day as %i more than %i's when it is a leap year",
    (year, before, leap) => {
      expect(leapYearsThrough(year) - leapYearsThrough(before)).toBe(leap);
    }
  );
});

describe(isValidDate, () => {
  it.each([
    [{ day: 29, month: 2, year: 2000 }, true],
    [{ day: 29, month: 2, year: 1900 }, false],
    [{ day: 31, month: 4, year: 2024 }, false],
    [{ day: 0, month: 1, year: 2024 }, false],
    [{ day: 1, month: 13, year: 2024 }, false],
    [{ day: 1, month: 0, year: 2024 }, false],
    [{ day: 31, month: 1, year: 2024 }, true],
    [{ day: 1, month: 12, year: 2024 }, true],
    [{ day: 1, month: 1, year: 2024 }, true],
  ])(
    "should answer %o as %s when asked whether it is a real day",
    (date, valid) => {
      expect(isValidDate(date)).toBe(valid);
    }
  );
});

describe(parseIsoDate, () => {
  it("should read the date when the text is YYYY-MM-DD", () => {
    expect(parseIsoDate("1990-07-15")).toStrictEqual(
      Option.some({ day: 15, month: 7, year: 1990 })
    );
  });

  it.each([
    "2024-2-1",
    "2023-02-29",
    "",
    "1990-07-15x",
    "x1990-07-15",
    " 199-07-15",
    "1990- 7-15",
    "1990-07- 5",
  ])("should give none when the text is %j", (text) => {
    expect(Option.isNone(parseIsoDate(text))).toBeTruthy();
  });
});

describe(formatIsoDate, () => {
  it("should pad the month and the day when they have one digit", () => {
    expect(formatIsoDate({ day: 5, month: 1, year: 1990 })).toBe("1990-01-05");
  });
});

describe(addDays, () => {
  it("should cross the end of February when the year is a leap year", () => {
    expect(addDays({ day: 28, month: 2, year: 2024 }, 2)).toStrictEqual({
      day: 1,
      month: 3,
      year: 2024,
    });
  });
});

describe(dayGanzhi, () => {
  // Perpetual calendars give 1949-10-01 as 甲子 and 2000-01-01 as 戊午.
  it.each([
    [{ day: 1, month: 1, year: 1900 }, "甲戌"],
    [{ day: 1, month: 10, year: 1949 }, "甲子"],
    [{ day: 1, month: 1, year: 2000 }, "戊午"],
    [{ day: 1, month: 1, year: 2024 }, "甲子"],
    [{ day: 29, month: 2, year: 2024 }, "癸亥"],
    [{ day: 1, month: 3, year: 2024 }, "甲子"],
  ])("should give %o the pair %s when its day is counted", (date, label) => {
    expect(labelOf(dayGanzhi(date))).toBe(label);
  });
});

describe(calendarYearGanzhi, () => {
  it.each([
    [1984, "甲子"],
    [2000, "庚辰"],
    [2024, "甲辰"],
    [1900, "庚子"],
  ])(
    "should give %i the pair %s when the year starts on 1 January",
    (year, label) => {
      expect(labelOf(calendarYearGanzhi(year))).toBe(label);
    }
  );
});

describe(ganzhiIndexOf, () => {
  it.each([
    [0, 0, 0],
    [2, 2, 2],
    [9, 11, 59],
    [4, 2, 14],
  ])(
    "should give stem %i and branch %i the index %i when they pair",
    (stem, branch, index) => {
      expect(ganzhiIndexOf(stem, branch)).toBe(index);
    }
  );
});

describe(searchSunLongitude, () => {
  it("should find nothing when the longitude is not reached within the limit", () => {
    expect(Option.isNone(searchSunLongitude(0, 0, 1))).toBeTruthy();
  });
});

describe(solarMonthOf, () => {
  it.each([
    [
      { day: 3, month: 2, year: 2024 },
      { monthIndex: 11, solarYear: 2023 },
    ],
    [
      { day: 5, month: 2, year: 2024 },
      { monthIndex: 0, solarYear: 2024 },
    ],
    [
      { day: 25, month: 12, year: 1999 },
      { monthIndex: 10, solarYear: 1999 },
    ],
  ])("should place %o in %o when the year starts at 立春", (date, expected) => {
    const { monthIndex, solarYear } = solarMonthOf(date);
    expect({ monthIndex, solarYear }).toStrictEqual(expected);
  });
});

describe(monthOfChuki, () => {
  it.each([
    // 雨水 at 330°
    [11, 1],
    // 春分 at 360°
    [12, 2],
    // 穀雨 at 30°
    [1, 3],
    // 冬至 at 270°
    [9, 11],
    // 大寒 at 300°
    [10, 12],
  ])(
    "should give the %ith principal term after 0° the month %i when it names one",
    (k, month) => {
      expect(monthOfChuki(k)).toBe(month);
    }
  );
});

describe(toLunarDate, () => {
  // The NAOJ almanac's first days of lunar months and leap months.
  it.each([
    ["2024-02-10", { day: 1, isLeap: false, month: 1 }],
    ["2000-02-05", { day: 1, isLeap: false, month: 1 }],
    ["1990-01-27", { day: 1, isLeap: false, month: 1 }],
    ["2024-09-17", { day: 15, isLeap: false, month: 8 }],
    ["2023-03-22", { day: 1, isLeap: true, month: 2 }],
    ["2020-05-23", { day: 1, isLeap: true, month: 4 }],
    ["2017-06-24", { day: 1, isLeap: true, month: 5 }],
    ["2014-10-24", { day: 1, isLeap: true, month: 9 }],
    ["2012-04-21", { day: 1, isLeap: true, month: 3 }],
  ])(
    "should read %s as %o when converted to the lunisolar calendar",
    (iso, expected) => {
      expect(Option.flatMap(parseIsoDate(iso), toLunarDate)).toStrictEqual(
        Option.some(expected)
      );
    }
  );
});

describe(jstDateOfEpochMillis, () => {
  it.each([
    // 2026-12-07T14:59:59Z is 23:59:59 JST on the 7th.
    [1_796_655_599_000, { day: 7, month: 12, year: 2026 }],
    // 2026-12-07T15:00:00Z is midnight JST on the 8th.
    [1_796_655_600_000, { day: 8, month: 12, year: 2026 }],
  ])("should give %i the JST day %o when it is read", (millis, expected) => {
    expect(jstDateOfEpochMillis(millis)).toStrictEqual(expected);
  });
});

describe(jstDateOf, () => {
  it.each([0, 23.99])(
    "should give back 2024-02-04 when the instant is %f o'clock JST that day",
    (hour) => {
      expect(
        jstDateOf(jstInstant({ day: 4, month: 2, year: 2024 }, hour))
      ).toStrictEqual({ day: 4, month: 2, year: 2024 });
    }
  );
});

describe(fromDayNumber, () => {
  it.each([
    // The days around the start and the end of a 400-year era.
    { day: 1, month: 3, year: 2000 },
    { day: 29, month: 2, year: 2000 },
    { day: 29, month: 2, year: 2400 },
    { day: 1, month: 3, year: 2400 },
    { day: 1, month: 3, year: 1600 },
    // Around the century years that are not leap years.
    { day: 28, month: 2, year: 2100 },
    { day: 1, month: 3, year: 2100 },
    { day: 1, month: 3, year: 2200 },
    { day: 1, month: 3, year: 2300 },
    { day: 28, month: 2, year: 2300 },
    { day: 1, month: 1, year: 1 },
    // The first and the last day of every month.
    ...Array.flatMap([2023, 2024], (year) =>
      Array.flatMap(Array.range(1, 12), (month) => [
        { day: 1, month, year },
        {
          day: fromDayNumber(
            toDayNumber({ day: 1, month: month + 1, year }) - 1
          ).day,
          month,
          year,
        },
      ])
    ),
  ])("should give back %o when its day number is read", (date) => {
    expect(fromDayNumber(toDayNumber(date))).toStrictEqual(date);
  });
});
