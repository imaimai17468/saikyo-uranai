import { describe, expect, test } from "vitest";
import { fortuneFormSchema } from "./fortuneSchema";

const base = { sei: "今井", mei: "俊樹", birthdate: "1990-01-15" };

describe("フォームの検証", () => {
	test("IME の変換中に一瞬だけ出た画数欄の値（undefined）が残っていても通る", () => {
		// 「imai」をローマ字入力すると途中で「いm」になり、m の画数欄が一瞬だけできて消える
		const result = fortuneFormSchema.safeParse({
			...base,
			strokes: { m: undefined, s: undefined, n: undefined, k: undefined },
		});
		expect(result.success).toBe(true);
	});

	test("入力された画数は文字列のまま受け取る", () => {
		const result = fortuneFormSchema.safeParse({
			...base,
			sei: "髙橋",
			strokes: { 髙: "11" },
		});
		expect(result.success).toBe(true);
	});

	test("生年月日が空なら通らない", () => {
		const result = fortuneFormSchema.safeParse({
			...base,
			birthdate: "",
			strokes: {},
		});
		expect(result.success).toBe(false);
	});
});
