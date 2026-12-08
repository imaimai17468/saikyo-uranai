import { describe, expect, test } from "vitest";
import { BRANCHES } from "@/lib/fortune/core/ganzhi";
import { calcRokusei, nextCautionPeriod, ROKUSEI_STARS } from "./rokusei";

describe("星数と運命星", () => {
	test("1912-02-03 は星数46（運命数44−1+3）で木星＋", () => {
		const r = calcRokusei({ year: 1912, month: 2, day: 3 });
		expect(r.starNumber).toBe(46);
		expect(ROKUSEI_STARS[r.star]).toBe("木星");
		expect(r.plus).toBe(true);
	});

	test("1993-08-20（酉年）は土星−、注意の3年は戌・亥・子年", () => {
		const r = calcRokusei({ year: 1993, month: 8, day: 20 });
		expect(ROKUSEI_STARS[r.star]).toBe("土星");
		expect(r.plus).toBe(false);
		expect(r.cautionBranches.map((b) => BRANCHES[b])).toEqual([
			"戌",
			"亥",
			"子",
		]);
	});

	test("1月1日〜節分生まれも暦年の十二支で＋／−を決める", () => {
		// 1985-01-10 は 1985年（丑年）なので −
		expect(calcRokusei({ year: 1985, month: 1, day: 10 }).plus).toBe(false);
	});

	test("生まれ年が中心の年と同じなら二重星", () => {
		// 1970-02-13 は星数1（甲子）で土星、1970年は戌年で＋ → 中心の年（戌）生まれ
		const r = calcRokusei({ year: 1970, month: 2, day: 13 });
		expect(r.starNumber).toBe(1);
		expect(r.doubleStar).toBe(true);
	});
});

describe("次の注意の3年", () => {
	test("土星−（戌・亥・子）で2026年なら 2030〜2032年", () => {
		const r = calcRokusei({ year: 1993, month: 8, day: 20 });
		expect(nextCautionPeriod(r, 2026)).toEqual({
			from: 2030,
			to: 2032,
			inProgress: false,
		});
	});

	test("期間中なら進行中になる", () => {
		const r = calcRokusei({ year: 1993, month: 8, day: 20 });
		expect(nextCautionPeriod(r, 2031)).toEqual({
			from: 2030,
			to: 2032,
			inProgress: true,
		});
	});
});
