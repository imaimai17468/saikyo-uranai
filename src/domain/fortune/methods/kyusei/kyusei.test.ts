import { describe, expect, it } from "vite-plus/test";
import { honmeiStarNumber } from "./kyusei.ts";

describe(honmeiStarNumber, () => {
  it.each([
    // 三碧木星
    [2024, 3],
    // 二黒土星
    [2025, 2],
    // 一白水星
    [2026, 1],
    // 九紫火星
    [2000, 9],
    [1999, 1],
    [1990, 1],
    [1964, 9],
    [1900, 1],
  ])(
    "should give %i the star %i when the year starts at 立春",
    (year, star) => {
      expect(honmeiStarNumber(year)).toBe(star);
    }
  );
});
