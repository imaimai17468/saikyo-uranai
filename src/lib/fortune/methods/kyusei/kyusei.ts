/**
 * 九星気学（本命星）
 *
 * 計算ルール:
 * - 年は立春（太陽黄経 315°）で切り替わる。立春より前の生まれは前年の星。
 * - 本命星 = (11 − (立春基準の西暦 mod 9)) mod 9（0 は 9）
 *   検算: 2024年=三碧木星, 2025年=二黒土星, 2000年=九紫火星, 1990年=一白水星
 *   （九星は年ごとに 9→8→…→1 と逆順に巡る）
 * 立春当日生まれは正午生まれとみなし、時刻によっては前年の星になると明記する。
 */
import { formatJstTime, mod, type SimpleDate } from "@/lib/fortune/core/date";
import { solarMonthOf } from "@/lib/fortune/core/ganzhi";
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

export const STARS = [
	"一白水星",
	"二黒土星",
	"三碧木星",
	"四緑木星",
	"五黄土星",
	"六白金星",
	"七赤金星",
	"八白土星",
	"九紫火星",
] as const;

export const honmeiStarNumber = (solarYear: number): number => {
	const n = mod(11 - mod(solarYear, 9), 9);
	return n === 0 ? 9 : n;
};

type StarText = { tagline: string; text: string; theme: ThemeKey };

/** 星ごとの解釈（オリジナル文言） */
const STAR_TEXTS: StarText[] = [
	{
		tagline: "しなやかな水",
		text: "どんな器にもなじむ柔軟さと、内に秘めた粘り強さの持ち主。人の話をよく聞き、信頼される相談相手になります。",
		theme: "insight",
	},
	{
		tagline: "実りを育てる大地",
		text: "まじめで面倒見がよく、人やものごとをじっくり育てるタイプ。サポート役で本領を発揮します。",
		theme: "care",
	},
	{
		tagline: "芽吹く若木",
		text: "明るく行動的で、新しいことを始めるエネルギーにあふれています。思い切りのよさが魅力です。",
		theme: "lead",
	},
	{
		tagline: "そよぐ風",
		text: "人あたりがやわらかく、ご縁をつなぐのが上手。信用を大切にして交友の輪を広げます。",
		theme: "care",
	},
	{
		tagline: "中心に立つ王",
		text: "強い存在感と統率力をもつ人。ここ一番の勝負強さで、まわりを引っぱります。",
		theme: "lead",
	},
	{
		tagline: "天を照らす光",
		text: "責任感とプライドが高く、筋を通す人。高い目標に向かって努力を続けられます。",
		theme: "steady",
	},
	{
		tagline: "実りを楽しむ人",
		text: "社交的でユーモアがあり、人生を楽しむ天才。おしゃべりで場をなごませます。",
		theme: "express",
	},
	{
		tagline: "そびえる山",
		text: "どっしりとした安定感と、こつこつ積み上げる力。変化の時期にも芯がぶれません。",
		theme: "steady",
	},
	{
		tagline: "燃える炎",
		text: "華やかで頭の回転が速く、美しいものを見抜くセンスがあります。直感とひらめきが武器です。",
		theme: "express",
	},
];

export const kyuseiMethod = (date: SimpleDate): MethodResult => {
	const solar = solarMonthOf(date);
	const n = honmeiStarNumber(solar.solarYear);
	const t = STAR_TEXTS[n - 1];
	const notes = [
		"九星気学の年は立春で切り替わります（1月1日〜節分生まれは前年の星）。",
	];
	if (solar.setsuiriToday?.longitude === 315) {
		const other = STARS[honmeiStarNumber(solar.solarYear - 1) - 1];
		notes.unshift(
			`立春当日（${formatJstTime(solar.setsuiriToday.moment)}ごろ）の生まれです。正午生まれとして判定しているため、それより前に生まれた場合は${other}になります。`,
		);
	}
	return {
		id: "kyusei",
		name: "九星気学",
		emoji: "⭐",
		headline: STARS[n - 1],
		tagline: t.tagline,
		description: t.text,
		details: [
			{ label: "本命星", value: STARS[n - 1] },
			{ label: "基準の年", value: `${solar.solarYear}年（立春基準）` },
		],
		notes,
		themes: [t.theme],
	};
};
