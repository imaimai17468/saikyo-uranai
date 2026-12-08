import { z } from "zod";

/**
 * フォーム入力用のバリデーションスキーマ
 * 入力は 姓・名・生年月日 のみ
 */
export const fortuneFormSchema = z.object({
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
	/**
	 * 辞書にない字の画数（字 → 画数の文字列）
	 * 入力途中で一度だけ出て消えた欄（IME の変換中に一瞬まじった英字など）の値は undefined のまま残るので、
	 * undefined も許す。必要な字の画数がそろっているかは送信時に別に確かめる。
	 */
	strokes: z.record(z.string(), z.string().optional()),
});
