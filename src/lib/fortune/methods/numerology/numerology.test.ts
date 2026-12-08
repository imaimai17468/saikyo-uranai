import { describe, expect, test } from "vitest";
import { birthdayNumber, lifePathNumber, reduceNumber } from "./numerology";

describe("ライフパス数", () => {
	test.each([
		// 1+9+9+0+0+7+1+5 = 32 → 5
		[{ year: 1990, month: 7, day: 15 }, 5],
		// 2+0+0+0+0+2+2+9 = 15 → 6（閏日）
		[{ year: 2000, month: 2, day: 29 }, 6],
		// 1+9+8+5+1+1+2+9 = 36 → 9
		[{ year: 1985, month: 11, day: 29 }, 9],
		// 1+9+7+0+0+9+0+4 = 30 → 3
		[{ year: 1970, month: 9, day: 4 }, 3],
		// 1+9+9+4+0+1+2+8 = 34 → 7
		[{ year: 1994, month: 1, day: 28 }, 7],
	])("%o は %i", (date, expected) => {
		expect(lifePathNumber(date)).toBe(expected);
	});

	test("合計が11・22・33ならマスターナンバーとして残す", () => {
		// 1+9+9+1+0+9+0+9 = 38 → 3+8 = 11 で止める
		expect(lifePathNumber({ year: 1991, month: 9, day: 9 })).toBe(11);
		// 2+0+0+9+0+9+0+2 = 22
		expect(lifePathNumber({ year: 2009, month: 9, day: 2 })).toBe(22);
		// 1+9+5+0+0+9+0+9 = 33
		expect(lifePathNumber({ year: 1950, month: 9, day: 9 })).toBe(33);
		expect(reduceNumber(44)).toBe(8);
	});
});

describe("バースデー数", () => {
	test.each([
		[7, 7],
		[11, 11],
		[22, 22],
		[29, 11],
		[31, 4],
	])("%i日生まれは %i", (day, expected) => {
		expect(birthdayNumber({ year: 2000, month: 1, day })).toBe(expected);
	});
});
