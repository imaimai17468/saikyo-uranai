/**
 * 占い結果の共通型
 */

/**
 * 総合まとめに使う「テーマ」
 * 各占術の結果を 6 つのテーマに寄せて集計し、共通する傾向を総合に出す。
 */
export type ThemeKey =
	| "lead" // 先頭に立つ・決断する
	| "care" // やさしさ・寄り添う
	| "insight" // 考える・探究する
	| "express" // 表現する・ひらめく
	| "steady" // 積み上げる・堅実
	| "free"; // 自由・変化を楽しむ

export type MethodId =
	| "seimei"
	| "numerology"
	| "western"
	| "sukuyo"
	| "kyusei"
	| "maya"
	| "shichu"
	| "rokusei"
	| "birthColor"
	| "chara3"
	| "animal";

export type DetailRow = {
	label: string;
	value: string;
	/** 補足（小さく表示） */
	note?: string;
};

export type MethodResult = {
	id: MethodId;
	/** 占術名 */
	name: string;
	/** 一覧で表示する絵文字 */
	emoji: string;
	/** 結果の見出し（例: 「獅子座」「ライフパス 7」） */
	headline: string;
	/** 見出しの補足（例: 「情熱の火のサイン」） */
	tagline: string;
	/** 本文 */
	description: string;
	/** 詳細の表 */
	details: DetailRow[];
	/** 計算上の簡略化・注意書き（時刻なし等） */
	notes: string[];
	/** 総合まとめ用のテーマ（強い順に 1〜2 個） */
	themes: ThemeKey[];
	/** 結果カード上の色（誕生日カラーなどで使う、任意） */
	color?: string;
};
