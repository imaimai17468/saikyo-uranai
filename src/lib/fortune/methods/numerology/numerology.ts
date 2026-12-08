/**
 * 数秘術（ピタゴラス式）
 *
 * - ライフパス数: 生年月日（西暦8桁）の数字をすべて足し、1桁になるまで足し続ける。
 *   途中で 11・22・33 になったらマスターナンバーとして止める。
 *   例: 1990-07-15 → 1+9+9+0+0+7+1+5 = 32 → 3+2 = 5
 * - バースデー数: 生まれた日の数字を 1 桁になるまで足す（11・22 はそのまま）。
 * 名前から出す数（ディスティニー・ソウル・パーソナリティ数）は名前の読み（ローマ字）が必要で、
 * 漢字からは読みを一意に決められないため出さない。
 */
import type { SimpleDate } from "@/lib/fortune/core/date";
import type { DetailRow, MethodResult, ThemeKey } from "@/lib/fortune/types";

const MASTER = new Set([11, 22, 33]);

const digitSum = (n: number): number =>
	String(n)
		.split("")
		.reduce((a, d) => a + Number(d), 0);

/** マスターナンバー（11/22/33）を残しながら 1 桁に還元する */
export const reduceNumber = (n: number, keepMaster = true): number => {
	let v = n;
	while (v > 9 && !(keepMaster && MASTER.has(v))) v = digitSum(v);
	return v;
};

export const lifePathNumber = ({ year, month, day }: SimpleDate): number => {
	const digits = `${year}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`;
	const total = [...digits].reduce((a, d) => a + Number(d), 0);
	return reduceNumber(total);
};

export const birthdayNumber = ({ day }: SimpleDate): number => {
	// 日は最大 31 なので 33 にはならない
	return reduceNumber(day);
};

type NumberText = { title: string; text: string; theme: ThemeKey };

/** 数ごとの意味（オリジナル文言） */
export const NUMBER_TEXTS: Record<number, NumberText> = {
	0: {
		title: "まっさら",
		text: "まだ形の決まっていない、可能性のかたまり。",
		theme: "free",
	},
	1: {
		title: "開拓者",
		text: "「まずやってみる」が口ぐせの先頭ランナー。自分で決めて動くほど運が開きます。",
		theme: "lead",
	},
	2: {
		title: "つなぎ役",
		text: "人の気持ちの変化に気づける繊細なアンテナの持ち主。誰かと組むと力が倍増します。",
		theme: "care",
	},
	3: {
		title: "楽しみ上手",
		text: "明るさと遊び心で場をあたためる表現者。楽しいと思うことが才能の入り口です。",
		theme: "express",
	},
	4: {
		title: "建築家",
		text: "コツコツ型の努力家。計画を立てて積み上げる力は、ほかの数にはない強みです。",
		theme: "steady",
	},
	5: {
		title: "旅人",
		text: "変化と刺激が大好きな自由人。いろいろ試すほど経験値がたまり、人生がおもしろくなります。",
		theme: "free",
	},
	6: {
		title: "まもり手",
		text: "身近な人を大切にする愛情深いタイプ。あなたがいる場所は、自然と居心地がよくなります。",
		theme: "care",
	},
	7: {
		title: "探究者",
		text: "「なぜ？」を突きつめる研究者肌。ひとりで考える時間が、ひらめきの源です。",
		theme: "insight",
	},
	8: {
		title: "実業家",
		text: "目標を現実に変えるパワフルな実行力。大きな舞台ほど燃えるタイプです。",
		theme: "lead",
	},
	9: {
		title: "賢者",
		text: "広い視野とやさしさをあわせ持つまとめ役。いろいろな人の気持ちを受けとめられます。",
		theme: "care",
	},
	11: {
		title: "ひらめきの使者",
		text: "マスターナンバー11。直感が鋭く、言葉にならないものを感じとる力があります。",
		theme: "insight",
	},
	22: {
		title: "夢の設計者",
		text: "マスターナンバー22。大きな理想を、現実の形にしていくスケールの大きな数です。",
		theme: "steady",
	},
	33: {
		title: "やさしさの灯",
		text: "マスターナンバー33。無条件のやさしさで、まわりの人の心を照らす特別な数です。",
		theme: "care",
	},
};

export const numerologyMethod = (date: SimpleDate): MethodResult => {
	const lp = lifePathNumber(date);
	const bd = birthdayNumber(date);
	const lpText = NUMBER_TEXTS[lp];
	const bdText = NUMBER_TEXTS[bd];

	const details: DetailRow[] = [
		{
			label: "ライフパス数",
			value: `${lp}（${lpText.title}）`,
			note: "人生のテーマ",
		},
		{
			label: "バースデー数",
			value: `${bd}（${bdText.title}）`,
			note: bdText.text,
		},
	];

	return {
		id: "numerology",
		name: "数秘術",
		emoji: "🔢",
		headline: `ライフパス ${lp}`,
		tagline: lpText.title,
		description: lpText.text,
		details,
		notes: [
			"名前から出す数（ディスティニー数など）は名前の読みが必要なため、生年月日から出す2つの数で占っています。",
		],
		themes: [lpText.theme],
	};
};
