import { describe, expect, it } from "vite-plus/test";
import { shukuIndexOf } from "./sukuyo.ts";

// Mansions are counted from 角: 室 is 11, 奎 13 and 婁 14.
describe(shukuIndexOf, () => {
  // 暦Wiki of the NAOJ: the 15th of the eighth month and the 13th of the ninth are both 婁.
  it.each([
    [{ day: 15, isLeap: false, month: 8 }, 14],
    [{ day: 13, isLeap: false, month: 9 }, 14],
    [{ day: 1, isLeap: false, month: 1 }, 11],
    [{ day: 28, isLeap: false, month: 1 }, 11],
    // A leap month takes the assignment of the month whose name it shares.
    [{ day: 1, isLeap: true, month: 2 }, 13],
  ])(
    "should give %o the mansion %i when counted from the month's first day",
    (lunar, index) => {
      expect(shukuIndexOf(lunar)).toBe(index);
    }
  );
});
