import { describe, expect, test } from "vitest";
import { calcSukuyo, SHUKU, shukuIndexOf } from "./sukuyo";

describe("本命宿の配当", () => {
	test("八月十五日は婁宿、九月十三日も婁宿（国立天文台 暦Wiki の例）", () => {
		expect(SHUKU[shukuIndexOf({ month: 8, day: 15, isLeap: false })]).toBe(
			"婁",
		);
		expect(SHUKU[shukuIndexOf({ month: 9, day: 13, isLeap: false })]).toBe(
			"婁",
		);
	});

	test("27日進むと同じ宿に戻る", () => {
		expect(shukuIndexOf({ month: 1, day: 28, isLeap: false })).toBe(
			shukuIndexOf({ month: 1, day: 1, isLeap: false }),
		);
	});
});

describe("新暦の生年月日から本命宿", () => {
	test("2024-02-10（旧暦正月一日）は室宿", () => {
		expect(calcSukuyo({ year: 2024, month: 2, day: 10 }).shuku).toBe("室");
	});

	test("2024-09-17（旧暦八月十五日・中秋）は婁宿", () => {
		expect(calcSukuyo({ year: 2024, month: 9, day: 17 }).shuku).toBe("婁");
	});

	test("閏月（2023-03-22 = 閏二月一日）は二月と同じ配当で奎宿", () => {
		const r = calcSukuyo({ year: 2023, month: 3, day: 22 });
		expect(r.lunar).toEqual({ month: 2, day: 1, isLeap: true });
		expect(r.shuku).toBe("奎");
	});
});
