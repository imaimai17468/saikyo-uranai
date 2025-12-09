import { z } from "zod";

/**
 * フォーム入力用のバリデーションスキーマ
 */
export const fortuneFormSchema = z.object({
	name: z
		.string()
		.min(1, { message: "名前を入力してください" })
		.max(50, { message: "名前は50文字以内で入力してください" }),
	birthYear: z
		.string()
		.regex(/^\d{4}$/, { message: "西暦4桁で入力してください" })
		.refine(
			(val) => {
				const year = Number.parseInt(val);
				const currentYear = new Date().getFullYear();
				return year >= 1900 && year <= currentYear;
			},
			{ message: "1900年から現在までの年を入力してください" },
		),
	birthMonth: z
		.string()
		.regex(/^(0?[1-9]|1[0-2])$/, { message: "1〜12の月を入力してください" }),
	birthDay: z.string().regex(/^(0?[1-9]|[12]\d|3[01])$/, {
		message: "1〜31の日を入力してください",
	}),
});

/**
 * API リクエスト用のバリデーションスキーマ
 */
export const fortuneRequestSchema = z.object({
	name: z.string().min(1),
	birthdate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

/**
 * 占い結果の個別項目のスキーマ
 */
const fortuneResultSchema = z.object({
	title: z.string(),
	content: z.string(),
});

/**
 * API レスポンス用のバリデーションスキーマ
 */
export const fortuneResponseSchema = z.object({
	results: z.object({
		westernAstrology: fortuneResultSchema,
		numerology: fortuneResultSchema,
		fourPillars: fortuneResultSchema,
		nineStars: fortuneResultSchema,
		moonStation: fortuneResultSchema,
		sixStars: fortuneResultSchema,
		zeroScience: fortuneResultSchema,
		calendar: fortuneResultSchema,
		nameReading: fortuneResultSchema,
		soundSpirit: fortuneResultSchema,
	}),
});
