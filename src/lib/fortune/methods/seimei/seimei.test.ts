import { describe, expect, test } from "vitest";
import { normalizeNumber, numberMeaning } from "./numberMeanings";
import { calcSeimei } from "./seimei";
import {
	findUnknownChars,
	lookupStrokes,
	parseStrokeOverrides,
} from "./strokes";

describe("画数辞書", () => {
	test("新字体の実画数で数える（KANJIDIC2）", () => {
		expect(lookupStrokes("山")?.strokes).toBe(3);
		expect(lookupStrokes("藤")?.strokes).toBe(18);
		expect(lookupStrokes("沢")?.strokes).toBe(7);
		expect(lookupStrokes("澤")?.strokes).toBe(16);
	});

	test("かなは独自の表で数え、濁点は+2・半濁点は+1になる", () => {
		expect(lookupStrokes("か")?.strokes).toBe(3);
		expect(lookupStrokes("が")?.strokes).toBe(5);
		expect(lookupStrokes("ぱ")?.strokes).toBe(4);
		expect(lookupStrokes("ゃ")?.strokes).toBe(3);
		expect(lookupStrokes("々")?.strokes).toBe(3);
	});

	test("辞書にない字は手入力の画数で補える", () => {
		expect(findUnknownChars("髙橋")).toEqual(["髙"]);
		const overrides = parseStrokeOverrides("髙:11");
		expect(findUnknownChars("髙橋", overrides)).toEqual([]);
		expect(lookupStrokes("髙", overrides)).toEqual({
			char: "髙",
			strokes: 11,
			source: "manual",
		});
	});

	test("不正な手入力は無視する", () => {
		expect(parseStrokeOverrides("髙:0,あい:3,x:abc")).toEqual({});
	});
});

describe("五格", () => {
	test("山田太郎は 天格8・人格9・地格13・外格12・総格21", () => {
		// 山3 田5 太4 郎9（総格21 は姓名判断の解説でよく使われる例）
		const raw = calcSeimei({ sei: "山田", mei: "太郎" });
		if (!raw.ok) throw new Error("ng");
		expect(raw.ten.value).toBe(8);
		expect(raw.jin.value).toBe(9);
		expect(raw.chi.value).toBe(13);
		expect(raw.gai.value).toBe(12);
		expect(raw.sou.value).toBe(21);
	});

	test("1字姓・1字名には霊数1を足し、外格は2になる", () => {
		// 林8 修10
		const raw = calcSeimei({ sei: "林", mei: "修" });
		if (!raw.ok) throw new Error("ng");
		expect(raw.ten.value).toBe(9);
		expect(raw.chi.value).toBe(11);
		expect(raw.jin.value).toBe(18);
		expect(raw.gai.value).toBe(2);
		expect(raw.sou.value).toBe(18);
	});

	test("3字姓・1字名では名側だけに霊数が付く", () => {
		// 佐々木: 佐7 々3 木4 / 光6
		const raw = calcSeimei({ sei: "佐々木", mei: "光" });
		if (!raw.ok) throw new Error("ng");
		expect(raw.ten.value).toBe(14);
		expect(raw.jin.value).toBe(10);
		expect(raw.chi.value).toBe(7);
		expect(raw.gai.value).toBe(11);
		expect(raw.sou.value).toBe(20);
	});

	test("辞書にない字があると計算せずに字を返す", () => {
		const raw = calcSeimei({ sei: "髙橋", mei: "一" });
		expect(raw).toEqual({ ok: false, unknownChars: ["髙"] });
	});
});

describe("八十一数理", () => {
	test("82以上は80を引いて判断する", () => {
		expect(normalizeNumber(81)).toBe(81);
		expect(normalizeNumber(82)).toBe(2);
		expect(normalizeNumber(165)).toBe(5);
	});

	test.each([
		[1, "大吉"],
		[4, "凶"],
		[21, "大吉"],
		[30, "半吉"],
	])("%i画は %s", (n, luck) => {
		expect(numberMeaning(n).luck).toBe(luck);
	});
});
