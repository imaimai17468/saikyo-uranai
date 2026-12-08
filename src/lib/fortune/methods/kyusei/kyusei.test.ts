import { describe, expect, test } from "vitest";
import { honmeiStarNumber, kyuseiMethod, STARS } from "./kyusei";

describe("本命星（年）", () => {
	test.each([
		[2024, "三碧木星"],
		[2025, "二黒土星"],
		[2026, "一白水星"],
		[2000, "九紫火星"],
		[1999, "一白水星"],
		[1990, "一白水星"],
		[1964, "九紫火星"],
		[1900, "一白水星"],
	])("%i年は %s", (year, expected) => {
		expect(STARS[honmeiStarNumber(year) - 1]).toBe(expected);
	});
});

describe("立春の切り替え", () => {
	test("2024-02-03（節分）は前年の四緑木星", () => {
		expect(kyuseiMethod({ year: 2024, month: 2, day: 3 }).headline).toBe(
			"四緑木星",
		);
	});

	test("2024-02-05 は三碧木星", () => {
		expect(kyuseiMethod({ year: 2024, month: 2, day: 5 }).headline).toBe(
			"三碧木星",
		);
	});

	test("立春当日（2024-02-04 17:27）は正午判定で前年の星になり、注意書きが付く", () => {
		const r = kyuseiMethod({ year: 2024, month: 2, day: 4 });
		expect(r.headline).toBe("四緑木星");
		expect(r.notes[0]).toContain("立春当日");
	});

	test("1月生まれは前年の星（2000-01-15 → 1999年 一白水星）", () => {
		expect(kyuseiMethod({ year: 2000, month: 1, day: 15 }).headline).toBe(
			"一白水星",
		);
	});
});
