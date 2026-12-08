import { describe, expect, test } from "vitest";
import { calcMaya, kinNumber, SEALS } from "./maya";

describe("KIN番号（ドリームスペル）", () => {
	test.each([
		// 基準日
		[{ year: 1987, month: 7, day: 26 }, 34],
		// 2012-12-21 = KIN 207 青い水晶の手
		[{ year: 2012, month: 12, day: 21 }, 207],
		// 2013-07-26 = KIN 164 黄色い銀河の種
		[{ year: 2013, month: 7, day: 26 }, 164],
	])("%o は KIN %i", (date, kin) => {
		expect(kinNumber(date)).toBe(kin);
	});

	test("2012-12-21 は 青い手・音12", () => {
		const r = calcMaya({ year: 2012, month: 12, day: 21 });
		expect(SEALS[r.seal]).toBe("青い手");
		expect(r.tone).toBe(12);
	});

	test("2月29日は2月28日と同じKINで、3月1日は翌KIN", () => {
		const feb28 = kinNumber({ year: 2024, month: 2, day: 28 });
		expect(kinNumber({ year: 2024, month: 2, day: 29 })).toBe(feb28);
		expect(kinNumber({ year: 2024, month: 3, day: 1 })).toBe((feb28 % 260) + 1);
	});

	test("基準日より前（1900年代前半）も同じ規則で数える", () => {
		// 1年前は 365 日前 → 34 - 105 = -71 → 189
		expect(kinNumber({ year: 1986, month: 7, day: 26 })).toBe(189);
		// 閏日をまたぐ: 1984-07-26 は 3年前（365×3 日前）→ 34 - 315 → 239
		expect(kinNumber({ year: 1984, month: 7, day: 26 })).toBe(239);
	});
});
