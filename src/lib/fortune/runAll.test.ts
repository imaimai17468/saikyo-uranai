import { describe, expect, test } from "vitest";
import { runAllFortunes, toFullRomaji } from "./runAll";
import { buildSummary } from "./summary";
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

describe("総合まとめ", () => {
	test("多くの占術が示すテーマが上位になる", () => {
		const summary = buildSummary([
			fake("A", ["care"]),
			fake("B", ["care", "lead"]),
			fake("C", ["insight"]),
			fake("D", ["lead"]),
		]);
		expect(summary.top.map((t) => t.theme)).toEqual(["care", "lead"]);
		expect(summary.text).toContain("4の占いのうち2つ");
	});
});

describe("全占術の一括計算", () => {
	test("11種類の結果がそろい、総合が作られる", () => {
		const report = runAllFortunes({
			sei: "山田",
			mei: "太郎",
			birthdate: { year: 1990, month: 7, day: 15 },
			seiKana: "やまだ",
			meiKana: "たろう",
			today: { year: 2026, month: 12, day: 8 },
		});
		expect(report.methods).toHaveLength(11);
		expect(report.romaji).toBe("YAMADA TARO");
		expect(report.summary.title.length).toBeGreaterThan(0);
	});

	test("ふりがなが片方だけならローマ字は作らない", () => {
		expect(toFullRomaji("やまだ", "")).toBeNull();
	});
});
