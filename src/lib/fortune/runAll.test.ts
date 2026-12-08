import { describe, expect, test } from "vitest";
import { runAllFortunes } from "./runAll";
import { scoreThemes } from "./summary";
import type { MethodResult } from "./types";

const fake = (name: string, themes: MethodResult["themes"]): MethodResult => ({
	id: "seimei",
	name,
	emoji: "",
	headline: "",
	tagline: "",
	description: "",
	details: [],
	notes: [],
	themes,
});

describe("テーマの集計", () => {
	test("多くの占術が示すテーマが上位になり、示されないテーマも0点で入る", () => {
		const scores = scoreThemes([
			fake("A", ["care"]),
			fake("B", ["care", "lead"]),
			fake("C", ["insight"]),
			fake("D", ["lead"]),
		]);
		expect(scores.map((t) => t.theme)).toEqual([
			"care",
			"lead",
			"insight",
			"express",
			"steady",
			"free",
		]);
		expect(scores.map((t) => t.score)).toEqual([4, 3, 2, 0, 0, 0]);
	});
});

describe("全占術の一括計算", () => {
	const input = {
		sei: "山田",
		mei: "太郎",
		birthdate: { year: 1990, month: 7, day: 15 },
		today: { year: 2026, month: 12, day: 8 },
	};

	test("9種類の内訳と、1本の統合鑑定が作られる", () => {
		const report = runAllFortunes(input);
		expect(report.methods).toHaveLength(9);
		expect(report.reading.title.length).toBeGreaterThan(0);
		expect(report.reading.sections.map((s) => s.key)).toEqual([
			"strength",
			"weakness",
			"work",
			"love",
			"money",
			"flow",
		]);
	});

	test("同じ入力なら同じ鑑定になる", () => {
		expect(runAllFortunes(input).reading).toEqual(
			runAllFortunes(input).reading,
		);
	});
});
