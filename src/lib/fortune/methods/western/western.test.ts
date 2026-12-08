import { describe, expect, test } from "vitest";
import { calcWestern, SIGNS, westernMethod } from "./western";

describe("太陽星座", () => {
	test.each([
		[{ year: 1990, month: 8, day: 15 }, "獅子座"],
		[{ year: 2000, month: 1, day: 1 }, "山羊座"],
		[{ year: 1964, month: 12, day: 25 }, "山羊座"],
		[{ year: 2008, month: 2, day: 29 }, "魚座"],
		[{ year: 1975, month: 4, day: 30 }, "牡牛座"],
	])("%o は %s", (date, expected) => {
		expect(SIGNS[calcWestern(date).sun]).toBe(expected);
	});

	test("境目の日は正午で判定し、時刻によっては隣の星座と明記する", () => {
		// 2024年は 7/22 15:44 JST に太陽が獅子座へ入る（正午はまだ蟹座）
		const raw = calcWestern({ year: 2024, month: 7, day: 22 });
		expect(SIGNS[raw.sun]).toBe("蟹座");
		expect(raw.sunCusp && SIGNS[raw.sunCusp.to]).toBe("獅子座");
		const result = westernMethod({ year: 2024, month: 7, day: 22 });
		expect(result.notes[0]).toContain("獅子座");
	});

	test("境目でない日は cusp なし", () => {
		expect(calcWestern({ year: 2024, month: 7, day: 10 }).sunCusp).toBeNull();
	});
});

describe("月星座（おおよそ）", () => {
	test("候補は1つか、隣り合う2つ", () => {
		for (let day = 1; day <= 28; day++) {
			const { moon } = calcWestern({ year: 2001, month: 5, day });
			expect(moon.length === 1 || (moon[0] + 1) % 12 === moon[1]).toBe(true);
		}
	});
});
