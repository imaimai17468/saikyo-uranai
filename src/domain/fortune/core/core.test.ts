import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { searchSunLongitude, sunBoundaryOnDay } from "./astro.ts";
import {
  addDays,
  formatIsoDate,
  formatJstTime,
  fromDayNumber,
  isAfter,
  isLeapYear,
  isValidDate,
  jstDateOf,
  jstDateOfEpochMillis,
  parseIsoDate,
  toDayNumber,
} from "./date.ts";
import {
  calendarYearGanzhi,
  dayGanzhi,
  ganzhiIndexOf,
  isRisshun,
  setsuName,
  solarMonthOf,
} from "./ganzhi.ts";
import { monthFromChuki, toLunarDate } from "./lunar-calendar.ts";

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

describe(isLeapYear, () => {
  it.each([
    [2000, true],
    [1900, false],
    [2024, true],
    [2023, false],
  ])(
    "should answer %i as %s when asked whether it is a leap year",
    (year, leap) => {
      expect(isLeapYear(year)).toBe(leap);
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
    [{ day: 1.5, month: 1, year: 2024 }, false],
    [{ day: 1, month: 1.5, year: 2024 }, false],
    [{ day: 1, month: 1, year: 2024.5 }, false],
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

  it.each(["2024-2-1", "2023-02-29", "", "1990-07-15x"])(
    "should give none when the text is %j",
    (text) => {
      expect(Option.isNone(parseIsoDate(text))).toBeTruthy();
    }
  );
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

describe(isAfter, () => {
  it.each([
    [{ day: 9, month: 12, year: 2026 }, true],
    [{ day: 8, month: 12, year: 2026 }, false],
  ])("should answer %o as %s when today is 2026-12-08", (date, after) => {
    expect(isAfter(date, { day: 8, month: 12, year: 2026 })).toBe(after);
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
    expect(dayGanzhi(date).label).toBe(label);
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
      expect(calendarYearGanzhi(year).label).toBe(label);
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

describe(sunBoundaryOnDay, () => {
  // The NAOJ almanac gives 立春 2021 as 2/3 23:59 and 立春 2024 as 2/4 17:27.
  it("should find 立春 at 23時59分 when the day is 2021-02-03", () => {
    expect(
      Option.map(
        sunBoundaryOnDay({ day: 3, month: 2, year: 2021 }, 30, 15),
        (b) => formatJstTime(b.instant)
      )
    ).toStrictEqual(Option.some("23時59分"));
  });

  it("should place 立春 2021 on 2021-02-03 when the instant is read in JST", () => {
    expect(
      Option.map(
        sunBoundaryOnDay({ day: 3, month: 2, year: 2021 }, 30, 15),
        (b) => jstDateOf(b.instant)
      )
    ).toStrictEqual(Option.some({ day: 3, month: 2, year: 2021 }));
  });

  it("should find 立春 at 17時27分 when the day is 2024-02-04", () => {
    expect(
      Option.map(
        sunBoundaryOnDay({ day: 4, month: 2, year: 2024 }, 30, 15),
        (b) => formatJstTime(b.instant)
      )
    ).toStrictEqual(Option.some("17時27分"));
  });

  it("should find no term when the day holds none", () => {
    expect(
      Option.isNone(sunBoundaryOnDay({ day: 10, month: 7, year: 2024 }, 30, 15))
    ).toBeTruthy();
  });
});

describe(searchSunLongitude, () => {
  it("should find nothing when the longitude is not reached within the limit", () => {
    expect(Option.isNone(searchSunLongitude(0, 0, 1))).toBeTruthy();
  });
});

describe(isRisshun, () => {
  it("should answer false when the day starts another month's term", () => {
    expect(
      isRisshun(sunBoundaryOnDay({ day: 5, month: 3, year: 2024 }, 30, 15))
    ).toBeFalsy();
  });
});

describe(setsuName, () => {
  it.each([
    [315, "立春"],
    [345, "啓蟄"],
    [285, "小寒"],
  ])(
    "should name the term at %i° %s when it starts a month",
    (longitude, name) => {
      expect(setsuName(longitude)).toBe(name);
    }
  );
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

describe(monthFromChuki, () => {
  it.each([
    [330, 1],
    [0, 2],
    [270, 11],
    [300, 12],
  ])(
    "should name the month %i when its principal term is at %i°",
    (longitude, month) => {
      expect(monthFromChuki(longitude)).toBe(month);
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
