/**
 * 干支と誕生日カラー（このアプリのオリジナル）
 *
 * - 干支: 生まれ年の干支（暦年・1月1日区切り。年賀状などで使う一般的な数え方）と、生まれた日の干支。
 *   四柱推命の年柱は立春区切りなので、1月1日〜節分生まれはずれることがある。
 * - 誕生日カラー: 月で色の系統（12系統）、日で色の深さ（1〜10日=淡, 11〜20日=澄, 21日〜=深）を決める
 *   36 色のオリジナル配色。既存の「誕生日の色」系サービスの配色表・文言は使っていない。
 */
import type { SimpleDate } from "@/lib/fortune/core/date";
import {
	BRANCH_ANIMALS,
	calendarYearGanzhi,
	dayGanzhi,
	STEM_READINGS,
} from "@/lib/fortune/core/ganzhi";
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

type ColorFamily = {
	family: string;
	trait: string;
	theme: ThemeKey;
	/** 淡・澄・深 の 3 色 [名前, HEX] */
	tones: [string, string][];
};

const FAMILIES: ColorFamily[] = [
	{
		family: "雪の白藍",
		trait: "まっさらな気持ちで新しいことを始められる人",
		theme: "free",
		tones: [
			["朝霜ブルー", "#cfe3f2"],
			["澄空シアン", "#5fb4e0"],
			["夜明け前の藍", "#2b4a8b"],
		],
	},
	{
		family: "梅のローズ",
		trait: "やさしさの中に芯の強さを秘めた人",
		theme: "care",
		tones: [
			["ほころびピンク", "#f6d0dc"],
			["紅梅ローズ", "#e0668d"],
			["深梅ワイン", "#8e2c50"],
		],
	},
	{
		family: "若草グリーン",
		trait: "まわりを元気にする伸びやかな人",
		theme: "free",
		tones: [
			["芽吹きミント", "#d6f0d2"],
			["若葉グリーン", "#72c06b"],
			["森の深緑", "#2f6b3a"],
		],
	},
	{
		family: "花明かりラベンダー",
		trait: "想像力ゆたかで夢を描くのが得意な人",
		theme: "insight",
		tones: [
			["霞ラベンダー", "#e5dcf5"],
			["すみれ色", "#9b7fd4"],
			["宵のバイオレット", "#55388f"],
		],
	},
	{
		family: "新緑ライム",
		trait: "好奇心のままに軽やかに動ける人",
		theme: "free",
		tones: [
			["そよ風ライム", "#eef6c8"],
			["レモンライム", "#c3dc4f"],
			["オリーブ", "#6f7f23"],
		],
	},
	{
		family: "紫陽花ブルー",
		trait: "空気を読み、場をととのえるのが上手な人",
		theme: "care",
		tones: [
			["雨上がりのブルー", "#d8e4f7"],
			["紫陽花ブルー", "#6f8fdc"],
			["群青の雨", "#2f3f8f"],
		],
	},
	{
		family: "ひまわりイエロー",
		trait: "笑顔でみんなを照らすムードメーカー",
		theme: "express",
		tones: [
			["陽だまりクリーム", "#fdf1c4"],
			["ひまわりイエロー", "#f6c933"],
			["夏の黄金", "#b98a12"],
		],
	},
	{
		family: "夕焼けオレンジ",
		trait: "情熱を行動に変えられるエネルギッシュな人",
		theme: "lead",
		tones: [
			["アプリコット", "#fde0c5"],
			["夕焼けオレンジ", "#f28a3a"],
			["焼き煉瓦", "#a3471c"],
		],
	},
	{
		family: "月見のゴールド",
		trait: "落ち着いた品のよさで信頼される人",
		theme: "steady",
		tones: [
			["月光ベージュ", "#f2e8d0"],
			["すすきゴールド", "#d2ae5c"],
			["琥珀", "#8a6420"],
		],
	},
	{
		family: "紅葉レッド",
		trait: "ここぞという場面で力を出せる勝負強い人",
		theme: "lead",
		tones: [
			["もみじピンク", "#f7d3cc"],
			["紅葉レッド", "#d9473a"],
			["深紅", "#8b1f22"],
		],
	},
	{
		family: "木枯らしブラウン",
		trait: "あたたかく、どっしりと人を支える人",
		theme: "steady",
		tones: [
			["ミルクティー", "#ecdccb"],
			["くるみブラウン", "#a9774c"],
			["こげ茶", "#5c3a22"],
		],
	},
	{
		family: "星降るネイビー",
		trait: "静かな情熱と深い思考をもつ人",
		theme: "insight",
		tones: [
			["冬の星明かり", "#d9dcef"],
			["ミッドナイトブルー", "#4a5aa8"],
			["星夜のネイビー", "#1f2757"],
		],
	},
];

const TONE_LABELS = [
	{ label: "淡", text: "やわらかく、人の気持ちに寄りそう" },
	{ label: "澄", text: "まっすぐで、自分の気持ちに正直な" },
	{ label: "深", text: "奥行きがあり、じっくり考える" },
];

export const birthColorOf = ({ month, day }: SimpleDate) => {
	const family = FAMILIES[month - 1];
	const tone = day <= 10 ? 0 : day <= 20 ? 1 : 2;
	const [name, hex] = family.tones[tone];
	return {
		family,
		tone,
		name,
		hex,
		/** 結果ページで色見本に添えるひとこと */
		message: `${family.trait}の色。`,
	};
};

export const birthColorMethod = (date: SimpleDate): MethodResult => {
	const color = birthColorOf(date);
	const year = calendarYearGanzhi(date.year);
	const day = dayGanzhi(date);
	return {
		id: "birthColor",
		name: "干支と誕生日カラー",
		emoji: "🎨",
		headline: color.name,
		tagline: `${year.label}年（${BRANCH_ANIMALS[year.branch]}どし）生まれ`,
		description: `誕生日カラーは「${color.family.family}」系の${TONE_LABELS[color.tone].label}色。${TONE_LABELS[color.tone].text}、${color.family.trait}です。迷ったときはこの色を身につけると、自分らしさを思い出せます。`,
		details: [
			{ label: "誕生日カラー", value: `${color.name}（${color.hex}）` },
			{
				label: "生まれ年の干支",
				value: `${year.label}（${STEM_READINGS[year.stem]}・${BRANCH_ANIMALS[year.branch]}）`,
			},
			{ label: "生まれ日の干支", value: day.label },
		],
		notes: [
			"誕生日カラーはこのアプリ独自の36色です。",
			"生まれ年の干支は1月1日区切り（四柱推命の年柱は立春区切り）です。",
		],
		themes: [color.family.theme],
		color: color.hex,
	};
};
