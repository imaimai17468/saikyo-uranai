import { describe, expect, it } from "vite-plus/test";
import { birthdateLabel, japaneseDate } from "./japanese-date.ts";

describe(birthdateLabel, () => {
  it("should write the date in Japanese when a birthdate is shown", () => {
    expect(birthdateLabel({ day: 15, month: 1, year: 1990 })).toBe(
      "1990年1月15日生まれ"
    );
  });
});

describe(japaneseDate, () => {
  it("should write the year, month and day without padding when a date is shown", () => {
    expect(japaneseDate({ day: 5, month: 1, year: 2026 })).toBe("2026年1月5日");
  });
});
