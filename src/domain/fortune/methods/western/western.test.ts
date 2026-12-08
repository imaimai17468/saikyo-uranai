import { describe, expect, it } from "vite-plus/test";
import { moonSignOf, sunSignOf } from "./western.ts";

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

describe(moonSignOf, () => {
  it.each([
    // The Moon enters 牡牛座 between 12:00 and 13:00 JST on 1950-06-11.
    [{ day: 11, month: 6, year: 1950 }, 0],
    // It enters 射手座 between 11:00 and 12:00 JST on 1950-09-17.
    [{ day: 17, month: 9, year: 1950 }, 8],
  ])("should give %o the Moon sign %i when read at noon JST", (date, sign) => {
    expect(moonSignOf(date)).toBe(sign);
  });
});
