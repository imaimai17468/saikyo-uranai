/**
 * マヤ暦（ドリームスペル方式の KIN・太陽の紋章・銀河の音）
 *
 * 日本で一般に「マヤ暦占い」と呼ばれるものは、ホゼ・アグエイアス氏の
 * ドリームスペル（13の月の暦）方式。考古学上のツォルキン（GMT相関）とは数え方が違う。
 *
 * 計算ルール:
 * - 基準日: 1987-07-26 = KIN 34（ドリームスペルの基準として広く使われる日）
 * - 2月29日は数えない（「0.0 フナブ・ク」の日。2月28日と同じ KIN とする）
 * - KIN = 基準日からの日数（2/29 を除く）mod 260 で 1〜260
 * - 太陽の紋章 = (KIN − 1) mod 20、銀河の音 = (KIN − 1) mod 13 + 1
 * 検算: 2012-12-21 = KIN 207（青い水晶の手）, 2013-07-26 = KIN 164（黄色い銀河の種）
 */
import {
	diffDays,
	isLeapYear,
	mod,
	type SimpleDate,
} from "@/lib/fortune/core/date";
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

const ANCHOR: SimpleDate = { year: 1987, month: 7, day: 26 };
const ANCHOR_KIN = 34;

/** from から to までに含まれる 2/29 の数（from < 2/29 <= to） */
const countLeapDays = (from: SimpleDate, to: SimpleDate): number => {
	let count = 0;
	const [a, b] = diffDays(from, to) >= 0 ? [from, to] : [to, from];
	for (let y = a.year; y <= b.year; y++) {
		if (!isLeapYear(y)) continue;
		const leap = { year: y, month: 2, day: 29 };
		if (diffDays(a, leap) > 0 && diffDays(leap, b) >= 0) count++;
	}
	return diffDays(from, to) >= 0 ? count : -count;
};

export const kinNumber = (date: SimpleDate): number => {
	// 2/29 は 2/28 と同じ KIN
	const d = date.month === 2 && date.day === 29 ? { ...date, day: 28 } : date;
	const days = diffDays(ANCHOR, d) - countLeapDays(ANCHOR, d);
	return mod(ANCHOR_KIN - 1 + days, 260) + 1;
};

export const SEALS = [
	"赤い竜",
	"白い風",
	"青い夜",
	"黄色い種",
	"赤い蛇",
	"白い世界の橋渡し",
	"青い手",
	"黄色い星",
	"赤い月",
	"白い犬",
	"青い猿",
	"黄色い人",
	"赤い空歩く人",
	"白い魔法使い",
	"青い鷲",
	"黄色い戦士",
	"赤い地球",
	"白い鏡",
	"青い嵐",
	"黄色い太陽",
] as const;

type SealText = { text: string; theme: ThemeKey };

/** 紋章ごとの解釈（オリジナル文言） */
const SEAL_TEXTS: SealText[] = [
	{
		text: "ものごとを生み出し、育てる力。面倒見がよく、頼られるほど力が湧きます。",
		theme: "care",
	},
	{
		text: "言葉や想いを風のように届ける人。感じたことを伝えるとき、いちばん輝きます。",
		theme: "express",
	},
	{
		text: "夢をかたちにする想像力の人。自分だけの世界を大切にすると運が開きます。",
		theme: "insight",
	},
	{
		text: "目標を決めると一直線。小さな種をコツコツ育てて大きな花を咲かせます。",
		theme: "steady",
	},
	{
		text: "情熱と生命力にあふれた人。体で感じ、全力で動くことでエネルギーが巡ります。",
		theme: "lead",
	},
	{
		text: "人と人、場所と場所をつなぐかけ橋。手放すことで新しい出会いがやってきます。",
		theme: "care",
	},
	{
		text: "手をかけて物事を癒し、整える人。実際にやってみることで理解が深まります。",
		theme: "steady",
	},
	{
		text: "美しいものを愛する芸術家タイプ。センスを磨くほど人生が彩られます。",
		theme: "express",
	},
	{
		text: "流れにのって新しい道をひらく人。ひとつのことに打ちこむと大きな力になります。",
		theme: "free",
	},
	{
		text: "仲間を大切にする誠実な人。身内への愛情が、まわりを温かくします。",
		theme: "care",
	},
	{
		text: "遊び心とひらめきの人。楽しいと思うことに素直になるほど才能が伸びます。",
		theme: "express",
	},
	{
		text: "自分の考えを大切にする自由な人。人の役に立つ知恵を持っています。",
		theme: "insight",
	},
	{
		text: "人の役に立ちたい世話好き。動き回ることでチャンスをつかみます。",
		theme: "free",
	},
	{
		text: "相手を受け入れる器の大きな人。待つこと・許すことで物事が好転します。",
		theme: "care",
	},
	{
		text: "高い視点で全体を見渡す人。先を読む力でみんなを導きます。",
		theme: "insight",
	},
	{
		text: "問いを持ち、挑み続けるチャレンジャー。困難なほど燃えるタイプです。",
		theme: "lead",
	},
	{
		text: "まわりと息を合わせるのが上手な人。タイミングを読む力にすぐれています。",
		theme: "steady",
	},
	{
		text: "まっすぐで、ごまかしのない人。自分に正直でいるほど信頼が集まります。",
		theme: "insight",
	},
	{
		text: "変化を巻き起こすエネルギーの人。一度動き出すと、まわりを巻き込んで進みます。",
		theme: "free",
	},
	{
		text: "太陽のように明るく、みんなを照らすリーダー。おおらかさが魅力です。",
		theme: "lead",
	},
];

const TONE_TEXTS = [
	"ぶれない目的意識",
	"迷いながら選ぶ力",
	"人とつながる力",
	"かたちを整える力",
	"中心で輝く力",
	"バランスをとる力",
	"波長を合わせる力",
	"調和を生む力",
	"やりとげる力",
	"かたちにする力",
	"手放して変える力",
	"協力して広げる力",
	"次へつなげる力",
];

export const calcMaya = (date: SimpleDate) => {
	const kin = kinNumber(date);
	return {
		kin,
		seal: (kin - 1) % 20,
		tone: ((kin - 1) % 13) + 1,
	};
};

export const mayaMethod = (date: SimpleDate): MethodResult => {
	const { kin, seal, tone } = calcMaya(date);
	const t = SEAL_TEXTS[seal];
	return {
		id: "maya",
		name: "マヤ暦",
		emoji: "🌀",
		headline: `KIN ${kin}`,
		tagline: `${SEALS[seal]}・音${tone}`,
		description: `${t.text}銀河の音${tone}は「${TONE_TEXTS[tone - 1]}」。`,
		details: [
			{ label: "KIN番号", value: String(kin) },
			{ label: "太陽の紋章", value: SEALS[seal] },
			{ label: "銀河の音", value: `${tone}（${TONE_TEXTS[tone - 1]}）` },
		],
		notes: [
			"日本で広く使われているドリームスペル方式で計算しています（2月29日は2月28日と同じKIN）。",
		],
		themes: [t.theme],
	};
};
