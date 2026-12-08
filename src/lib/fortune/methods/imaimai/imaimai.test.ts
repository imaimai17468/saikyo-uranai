import { describe, expect, test } from "vitest";
import { addDays } from "@/lib/fortune/core/date";
import { ANIMALS, animalIndexOf, animalMethod } from "./animal";
import { CHARAS, calcChara3 } from "./chara3";

describe("いまいまい3キャラ診断", () => {
	test("同じ生年月日なら毎回同じ結果", () => {
		const date = { year: 1995, month: 6, day: 18 };
		expect(calcChara3(date)).toEqual(calcChara3(date));
	});

	test("3つとも 0〜11 の範囲", () => {
		for (let i = 0; i < 400; i++) {
			const r = calcChara3(addDays({ year: 1950, month: 1, day: 1 }, i * 97));
			for (const v of [r.inner, r.outer, r.past]) {
				expect(v).toBeGreaterThanOrEqual(0);
				expect(v).toBeLessThan(CHARAS.length);
			}
		}
	});
});

describe("いまいまいアニマル診断", () => {
	test("連続する日付で12種類すべてが出る", () => {
		const seen = new Set<number>();
		for (let i = 0; i < 60; i++) {
			seen.add(animalIndexOf(addDays({ year: 2001, month: 4, day: 1 }, i)));
		}
		expect(seen.size).toBe(ANIMALS.length);
	});

	test("1970年より前の日付でも計算できる", () => {
		const r = animalMethod({ year: 1931, month: 3, day: 3 });
		expect(r.headline.length).toBeGreaterThan(0);
	});
});
