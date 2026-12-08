import { describe, expect, it } from "vite-plus/test";
import { sunSignOf } from "./western.ts";

describe(sunSignOf, () => {
  it.each([
    // 獅子座
    [{ day: 15, month: 8, year: 1990 }, 4],
    // 山羊座
    [{ day: 1, month: 1, year: 2000 }, 9],
    [{ day: 25, month: 12, year: 1964 }, 9],
    // 魚座
    [{ day: 29, month: 2, year: 2008 }, 11],
    // 牡牛座
    [{ day: 30, month: 4, year: 1975 }, 1],
    // The Sun enters 獅子座 at 16:44 JST on 2024-07-22, after noon, so 蟹座.
    [{ day: 22, month: 7, year: 2024 }, 3],
  ])("should give %o the Sun sign %i when read at noon JST", (date, sign) => {
    expect(sunSignOf(date)).toBe(sign);
  });
});
