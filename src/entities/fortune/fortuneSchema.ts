import { z } from "zod";

/** ふりがな（ひらがな・カタカナ・ローマ字のいずれか） */
const kanaPattern = /^([ぁ-ゖァ-ヺー]+|[A-Za-z]+)$/;

const optionalKana = z
	.string()
	.trim()
	.max(20, { message: "20文字以内で入力してください" })
	.refine((v) => v === "" || kanaPattern.test(v), {
		message: "ひらがな・カタカナ・ローマ字のどれかで入力してください",
	});

/**
 * フォーム入力用のバリデーションスキーマ
 * 入力は 姓・名・生年月日 のみ（ふりがなは数秘術の名前数のための任意項目）
 */
export const fortuneFormSchema = z
	.object({
		sei: z
			.string()
			.trim()
			.min(1, { message: "姓を入力してください" })
			.max(10, { message: "姓は10文字以内で入力してください" }),
		mei: z
			.string()
			.trim()
			.min(1, { message: "名を入力してください" })
			.max(10, { message: "名は10文字以内で入力してください" }),
		birthdate: z
			.string()
			.regex(/^\d{4}-\d{2}-\d{2}$/, { message: "生年月日を選んでください" }),
		seiKana: optionalKana,
		meiKana: optionalKana,
		/** 辞書にない字の画数（字 → 画数の文字列） */
		strokes: z.record(z.string(), z.string()),
	})
	.refine((v) => (v.seiKana === "") === (v.meiKana === ""), {
		message: "ふりがなは姓・名の両方を入力してください",
		path: ["meiKana"],
	});
