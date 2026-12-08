/**
 * いまいまいアニマル診断（このアプリのオリジナル）
 *
 * 生年月日から 12 種類のオリジナル動物キャラを出す。性別は使わない。
 * 動物の選定・説明文・計算式はすべてオリジナル（既存の動物占いの動物・表・文言は使っていない）。
 *
 * 計算式（独自）: (1970-01-01 からの通算日数 × 7 + 月 × 5) mod 12
 * 相性のいい動物: 自分の番号 + 4（12 で割った余り）
 */
import { mod, type SimpleDate, toDayNumber } from "@/lib/fortune/core/date";
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

type Animal = {
	name: string;
	emoji: string;
	tagline: string;
	text: string;
	strength: string;
	theme: ThemeKey;
};

export const ANIMALS: Animal[] = [
	{
		name: "カワウソ",
		emoji: "🦦",
		tagline: "遊び心のアイデアマン",
		text: "楽しいことを見つける天才。仕事も遊びも、工夫しながら全力で楽しめます。",
		strength: "発想力",
		theme: "express",
	},
	{
		name: "フクロウ",
		emoji: "🦉",
		tagline: "夜ふかしの知恵者",
		text: "静かに全体を見わたし、ここぞというときに的確なひと言を言える人。",
		strength: "洞察力",
		theme: "insight",
	},
	{
		name: "ハリネズミ",
		emoji: "🦔",
		tagline: "繊細なこだわり屋",
		text: "最初は少し人見知り。でも心を開いた相手にはとことん誠実です。",
		strength: "誠実さ",
		theme: "steady",
	},
	{
		name: "シロクマ",
		emoji: "🐻‍❄️",
		tagline: "マイペースな大物",
		text: "まわりに流されず、自分のペースで大きなことを成しとげます。",
		strength: "包容力",
		theme: "steady",
	},
	{
		name: "キツネ",
		emoji: "🦊",
		tagline: "切りかえ上手な策士",
		text: "状況を読むのが早く、場面に合わせて動き方を変えられるクレバーな人。",
		strength: "対応力",
		theme: "insight",
	},
	{
		name: "イルカ",
		emoji: "🐬",
		tagline: "人の輪のつなぎ役",
		text: "人の気持ちを感じとり、みんなが楽しくいられるように動ける人。",
		strength: "共感力",
		theme: "care",
	},
	{
		name: "ペンギン",
		emoji: "🐧",
		tagline: "仲間思いのがんばり屋",
		text: "チームのために粘り強く動ける人。寒い時期ほど本領を発揮します。",
		strength: "忍耐力",
		theme: "care",
	},
	{
		name: "レッサーパンダ",
		emoji: "🐼",
		tagline: "愛され上手のマイペース",
		text: "自然体なのに、なぜか人に好かれる人。かざらない魅力があります。",
		strength: "親しみやすさ",
		theme: "express",
	},
	{
		name: "カメレオン",
		emoji: "🦎",
		tagline: "変化を楽しむ表現者",
		text: "環境に合わせて自分を変えられる柔軟さの持ち主。いろいろな顔が魅力です。",
		strength: "柔軟性",
		theme: "free",
	},
	{
		name: "ナマケモノ",
		emoji: "🦥",
		tagline: "省エネの達人",
		text: "あわてず焦らず、力を使うべきところを見極められる人。ここ一番の集中力は抜群です。",
		strength: "見極め力",
		theme: "steady",
	},
	{
		name: "アルパカ",
		emoji: "🦙",
		tagline: "おだやかな芯の強さ",
		text: "のんびりして見えて、いやなことははっきり断れる芯の強さがあります。",
		strength: "自分軸",
		theme: "lead",
	},
	{
		name: "ハチドリ",
		emoji: "🐦",
		tagline: "全力ではばたく行動派",
		text: "思い立ったらすぐ動くスピード感の人。小さな体で大きな距離を飛びます。",
		strength: "行動力",
		theme: "lead",
	},
];

export const animalIndexOf = (date: SimpleDate): number =>
	mod(toDayNumber(date) * 7 + date.month * 5, 12);

export const animalMethod = (date: SimpleDate): MethodResult => {
	const index = animalIndexOf(date);
	const a = ANIMALS[index];
	const partner = ANIMALS[(index + 4) % 12];
	return {
		id: "animal",
		name: "いまいまいアニマル診断",
		emoji: "🐾",
		headline: `${a.emoji} ${a.name}`,
		tagline: a.tagline,
		description: `${a.text}いちばんの武器は「${a.strength}」。相性のいい相棒は${partner.emoji}${partner.name}タイプです。`,
		details: [
			{ label: "アニマル", value: `${a.emoji} ${a.name}` },
			{ label: "武器", value: a.strength },
			{ label: "相性のいい相棒", value: `${partner.emoji} ${partner.name}` },
		],
		notes: ["このアプリのオリジナル診断です。性別は使っていません。"],
		themes: [a.theme],
	};
};
