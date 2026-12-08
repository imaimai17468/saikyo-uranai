import { describe, expect, test } from "vitest";
import { addDays } from "@/lib/fortune/core/date";
import {
	buildReading,
	elementExtremes,
	personalYearNumber,
	type ReadingFacts,
} from "./reading";
import { runAllFortunes } from "./runAll";
import type { ThemeKey } from "./types";

const theme = (t: ThemeKey, score: number) => ({
	theme: t,
	score,
	methods: [],
});

const baseFacts: ReadingFacts = {
	themes: [
		theme("lead", 6),
		theme("care", 4),
		theme("insight", 2),
		theme("express", 2),
		theme("steady", 1),
		theme("free", 0),
	],
	elementCounts: [1, 3, 1, 1, 0],
	birthdate: { year: 1990, month: 7, day: 15 },
	lifePath: 5,
	birthColor: {
		name: "ひまわりイエロー",
		hex: "#f6c933",
		message: "笑顔でみんなを照らすムードメーカーの色。",
	},
	caution: { from: 2030, to: 2032 },
	today: { year: 2026, month: 12, day: 8 },
};

const METHOD_NAMES = [
	"姓名判断",
	"数秘術",
	"西洋占星術",
	"宿曜",
	"九星",
	"マヤ暦",
	"四柱推命",
	"六つ星",
	"誕生日カラー",
];

describe("個人年数", () => {
	test("生まれた月日とその年の各桁を足して1桁にする", () => {
		// 7 + 1+5 + 2+0+2+6 = 23 → 5
		expect(personalYearNumber({ year: 1990, month: 7, day: 15 }, 2026)).toBe(5);
		// 7 + 1+5 + 2+0+2+7 = 24 → 6
		expect(personalYearNumber({ year: 1990, month: 7, day: 15 }, 2027)).toBe(6);
		// 1+2 + 3+1 + 2+0+2+6 = 17 → 8（マスターナンバーは残さない）
		expect(personalYearNumber({ year: 2000, month: 12, day: 31 }, 2026)).toBe(
			8,
		);
	});
});

describe("五行の偏り", () => {
	test("最も多い気と少ない気を返し、同数なら木火土金水の順で先のもの", () => {
		expect(elementExtremes([1, 3, 1, 1, 0])).toEqual({
			strong: "火",
			weak: "水",
		});
		expect(elementExtremes([2, 2, 1, 1, 0])).toEqual({
			strong: "木",
			weak: "水",
		});
		expect(elementExtremes([1, 1, 1, 1, 2])).toEqual({
			strong: "水",
			weak: "木",
		});
	});
});

describe("統合鑑定", () => {
	test("得点1位のテーマが本質の軸になり、2位が見出しに並ぶ", () => {
		const r = buildReading(baseFacts);
		expect(r.title).toBe("先頭に立つ力 × 寄りそう力");
		expect(r.essence).toContain("自分で決めて動き出す力");
		expect(r.essence).toContain("情熱と華やかさの気");
		expect(r.keywords).toEqual(["決断", "やさしさ", "情熱"]);
	});

	test("最下位のテーマと少ない気が「気をつけたいこと」に入る", () => {
		const r = buildReading(baseFacts);
		const weakness = r.sections.find((s) => s.key === "weakness");
		expect(weakness?.body).toContain("いつもと違う道やお店");
		expect(weakness?.body).toContain("休む・ゆだねる気");
	});

	test("誕生日カラーはそのまま出し、ラッキーカラーは少ない気を補う色", () => {
		const r = buildReading(baseFacts);
		expect(r.birthColor.name).toBe("ひまわりイエロー");
		expect(r.lucky.colorName).toBe("ネイビー");
		expect(r.lucky.number).toBe(5);
	});

	test("今年・来年が静かな充電期に入るときは、その注意が運気の流れに入る", () => {
		const calm = buildReading({
			...baseFacts,
			caution: { from: 2026, to: 2028 },
		});
		const flow = calm.sections.find((s) => s.key === "flow")?.body ?? "";
		expect(flow).toContain("今年（2026年）は「変化の年」");
		expect(flow).toContain("来年（2027年）は「愛情と責任の年」");
		expect(flow).toContain("この2年は、運気の流れとしては静かな充電期");
		expect(flow.match(/充電期/g)).toHaveLength(1);

		const nextOnly = buildReading({
			...baseFacts,
			caution: { from: 2027, to: 2029 },
		});
		const flow3 = nextOnly.sections.find((s) => s.key === "flow")?.body ?? "";
		expect(flow3).toContain("来年は運気の流れとして静かな充電期に入る");

		const active = buildReading(baseFacts);
		const flow2 = active.sections.find((s) => s.key === "flow")?.body ?? "";
		expect(flow2).not.toContain("充電期にあたります");
		expect(flow2).toContain("2030〜2032年ごろ");
	});

	test("本文に占いの名前を並べない", () => {
		for (let i = 0; i < 40; i++) {
			const report = runAllFortunes({
				sei: "佐藤",
				mei: "花子",
				birthdate: addDays({ year: 1960, month: 1, day: 1 }, i * 563),
				today: { year: 2026, month: 12, day: 8 },
			});
			const r = report.reading;
			const text = [
				r.title,
				r.catchphrase,
				r.essence,
				...r.sections.flatMap((s) => [s.body, ...(s.points ?? [])]),
			].join("");
			for (const name of METHOD_NAMES) {
				expect(text).not.toContain(name);
			}
		}
	});
});
