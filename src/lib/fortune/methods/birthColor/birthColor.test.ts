import { describe, expect, test } from "vitest";
import { birthColorMethod, birthColorOf } from "./birthColor";

describe("誕生日カラー", () => {
	test("月で系統、日で深さが決まる", () => {
		expect(birthColorOf({ year: 2000, month: 1, day: 10 }).name).toBe(
			"朝霜ブルー",
		);
		expect(birthColorOf({ year: 2000, month: 1, day: 11 }).name).toBe(
			"澄空シアン",
		);
		expect(birthColorOf({ year: 2000, month: 1, day: 31 }).name).toBe(
			"夜明け前の藍",
		);
		expect(birthColorOf({ year: 2000, month: 12, day: 25 }).name).toBe(
			"星夜のネイビー",
		);
	});

	test("生まれ年の干支は1月1日区切り（2024-01-10 は甲辰）", () => {
		const r = birthColorMethod({ year: 2024, month: 1, day: 10 });
		expect(r.tagline).toContain("甲辰");
		expect(r.color).toMatch(/^#[0-9a-f]{6}$/);
	});
});
