import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";
import { calcSukuyo, SHUKU, shukuIndexOf, sukuyoMethod } from "./sukuyo.ts";

describe(shukuIndexOf, () => {
  // 暦Wiki of the NAOJ: the 15th of the eighth month and the 13th of the ninth are both 婁.
  it.each([
    [{ day: 15, isLeap: false, month: 8 }, "婁"],
    [{ day: 13, isLeap: false, month: 9 }, "婁"],
    [{ day: 1, isLeap: false, month: 1 }, "室"],
    [{ day: 28, isLeap: false, month: 1 }, "室"],
  ])(
    "should give %o the mansion %s when counted from the month's first day",
    (lunar, shuku) => {
      expect(SHUKU[shukuIndexOf(lunar)]).toBe(shuku);
    }
  );
});

describe(calcSukuyo, () => {
  it.each([
    // The first day of the first lunar month of 2024.
    [{ day: 10, month: 2, year: 2024 }, "室"],
    // 中秋 of 2024: the 15th of the eighth month.
    [{ day: 17, month: 9, year: 2024 }, "婁"],
    // The first day of the leap second month of 2023 takes the second month's 奎.
    [{ day: 22, month: 3, year: 2023 }, "奎"],
  ])(
    "should give %o the mansion %s when read in the lunisolar calendar",
    (date, shuku) => {
      expect(Option.map(calcSukuyo(date), (raw) => raw.shuku)).toStrictEqual(
        Option.some(shuku)
      );
    }
  );
});

describe(sukuyoMethod, () => {
  it("should head the result with the mansion when the date is read", () => {
    expect(
      Option.map(
        sukuyoMethod({ day: 17, month: 9, year: 2024 }),
        (r) => r.headline
      )
    ).toStrictEqual(Option.some("婁宿"));
  });
});
