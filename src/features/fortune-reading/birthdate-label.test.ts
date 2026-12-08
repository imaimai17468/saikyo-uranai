import { describe, expect, it } from "vite-plus/test";
import { birthdateLabel } from "./birthdate-label.ts";

describe(birthdateLabel, () => {
  it("should write the date in Japanese when a birthdate is shown", () => {
    expect(birthdateLabel({ day: 15, month: 1, year: 1990 })).toBe(
      "1990年1月15日生まれ"
    );
  });
});
