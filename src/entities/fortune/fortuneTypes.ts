import type { z } from "zod";
import type { fortuneFormSchema, fortuneRequestSchema } from "./fortuneSchema";

/**
 * フォーム入力値の型
 */
export type FortuneFormValues = z.infer<typeof fortuneFormSchema>;

/**
 * API リクエストの型
 */
export type FortuneRequest = z.infer<typeof fortuneRequestSchema>;

/**
 * 占い結果の個別項目
 */
export type FortuneResult = {
	title: string;
	content: string;
};

/**
 * API レスポンスの型
 */
export type FortuneResponse = {
	results: {
		westernAstrology: FortuneResult;
		numerology: FortuneResult;
		fourPillars: FortuneResult;
		nineStars: FortuneResult;
		moonStation: FortuneResult;
		sixStars: FortuneResult;
		zeroScience: FortuneResult;
		calendar: FortuneResult;
		nameReading: FortuneResult;
		soundSpirit: FortuneResult;
	};
};

/**
 * 占い項目の定義
 */
export type FortuneItem = {
	key: keyof FortuneResponse["results"];
	label: string;
	emoji: string;
};

/**
 * 占い項目のリスト
 */
export const fortuneItems: readonly FortuneItem[] = [
	{ key: "westernAstrology", label: "西洋占星術", emoji: "♈" },
	{ key: "numerology", label: "数秘術", emoji: "🔢" },
	{ key: "fourPillars", label: "四柱推命", emoji: "📜" },
	{ key: "nineStars", label: "九星気学", emoji: "⭐" },
	{ key: "moonStation", label: "宿曜占星術", emoji: "🌙" },
	{ key: "sixStars", label: "六星占術", emoji: "✨" },
	{ key: "zeroScience", label: "0学占い", emoji: "⭕" },
	{ key: "calendar", label: "暦占い", emoji: "📅" },
	{ key: "nameReading", label: "姓名判断", emoji: "✍️" },
	{ key: "soundSpirit", label: "音霊占い", emoji: "🔊" },
] as const;
