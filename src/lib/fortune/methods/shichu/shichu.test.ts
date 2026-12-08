import { describe, expect, test } from "vitest";
import { calcShichu, TSUHEN, tsuhenOf } from "./shichu";

describe("三柱（年柱・月柱・日柱）", () => {
	test("2000-01-01 は 己卯年・丙子月・戊午日（立春前なので年は1999年）", () => {
		const r = calcShichu({ year: 2000, month: 1, day: 1 });
		expect([r.year.label, r.month.label, r.day.label]).toEqual([
			"己卯",
			"丙子",
			"戊午",
		]);
	});

	test("1984-02-05（立春の翌日）は 甲子年・丙寅月", () => {
		const r = calcShichu({ year: 1984, month: 2, day: 5 });
		expect(r.year.label).toBe("甲子");
		expect(r.month.label).toBe("丙寅");
	});

	test("2024-02-04（立春当日 17:27）は正午判定で 癸卯年・乙丑月 のまま", () => {
		const r = calcShichu({ year: 2024, month: 2, day: 4 });
		expect(r.year.label).toBe("癸卯");
		expect(r.month.label).toBe("乙丑");
		expect(r.setsuiri?.name).toBe("立春");
	});

	test("2024-02-05 は 甲辰年・丙寅月", () => {
		const r = calcShichu({ year: 2024, month: 2, day: 5 });
		expect([r.year.label, r.month.label]).toEqual(["甲辰", "丙寅"]);
	});

	test("啓蟄（2024-03-05）をまたぐと月柱が丁卯に変わる", () => {
		expect(calcShichu({ year: 2024, month: 3, day: 4 }).month.label).toBe(
			"丙寅",
		);
		expect(calcShichu({ year: 2024, month: 3, day: 6 }).month.label).toBe(
			"丁卯",
		);
	});

	test("五行の数は6字ぶん", () => {
		const r = calcShichu({ year: 1990, month: 7, day: 15 });
		expect(r.elementCounts.reduce((a, b) => a + b, 0)).toBe(6);
	});
});

describe("通変星", () => {
	test("日干が甲のとき、甲〜癸は比肩〜印綬の順になる", () => {
		const result = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => tsuhenOf(0, s));
		expect(result).toEqual([...TSUHEN]);
	});

	test("日干が庚のとき、甲は偏財・丁は正官・癸は傷官", () => {
		expect(tsuhenOf(6, 0)).toBe("偏財");
		expect(tsuhenOf(6, 3)).toBe("正官");
		expect(tsuhenOf(6, 9)).toBe("傷官");
	});
});
