/**
 * いまいまい3キャラ診断（このアプリのオリジナル）
 *
 * 生年月日から「素顔」「外の顔」「前世」の 3 キャラを出す。
 * キャラクター・説明文・計算式はすべてオリジナルで、既存の有料診断の表や文言は使っていない。
 *
 * 計算式（独自）:
 * - 素顔   = (日干支番号 × 7 + 月) mod 12
 * - 外の顔 = (西暦 × 5 + 月 × 3 + 日) mod 12
 * - 前世   = (マヤ暦 KIN + ライフパス数) mod 12
 */
import { mod, type SimpleDate } from "@/lib/fortune/core/date";
import { dayGanzhi } from "@/lib/fortune/core/ganzhi";
import { kinNumber } from "@/lib/fortune/methods/maya/maya";
import { lifePathNumber } from "@/lib/fortune/methods/numerology/numerology";
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

type Chara = { name: string; emoji: string; text: string; theme: ThemeKey };

export const CHARAS: Chara[] = [
	{
		name: "月夜のパン職人",
		emoji: "🥐",
		text: "毎日同じことをていねいに続けて、気づけばみんなの朝を支えている人。",
		theme: "steady",
	},
	{
		name: "迷子の宇宙飛行士",
		emoji: "🧑‍🚀",
		text: "決まった地図より、まだ誰も行っていない場所にワクワクする人。",
		theme: "free",
	},
	{
		name: "雨宿りの吟遊詩人",
		emoji: "🪕",
		text: "気持ちを言葉やメロディにして、人の心をそっとほどく人。",
		theme: "express",
	},
	{
		name: "図書館の番ネコ",
		emoji: "🐈‍⬛",
		text: "静かに観察して、誰よりも物事の本質をわかっている人。",
		theme: "insight",
	},
	{
		name: "灯台守のおばあ",
		emoji: "🗼",
		text: "迷った人に光を届ける、ぶれないやさしさの人。",
		theme: "care",
	},
	{
		name: "寝ぐせの発明家",
		emoji: "💡",
		text: "「こうしたらもっと面白い」を思いつく天才肌。",
		theme: "insight",
	},
	{
		name: "夕焼け応援団長",
		emoji: "📣",
		text: "声を出してみんなの背中を押す、熱いまとめ役。",
		theme: "lead",
	},
	{
		name: "屋台の名物店主",
		emoji: "🏮",
		text: "人を楽しませるのが大好きで、気づけば人の輪の真ん中にいる人。",
		theme: "express",
	},
	{
		name: "温泉宿の湯守",
		emoji: "♨️",
		text: "人がほっとできる場所をつくり、守るのが得意な人。",
		theme: "care",
	},
	{
		name: "雲の上の郵便屋",
		emoji: "✉️",
		text: "あちこちを軽やかに行き来して、人と人をつなぐ人。",
		theme: "free",
	},
	{
		name: "お城の作戦参謀",
		emoji: "♟️",
		text: "先を読み、勝ち筋を描いてチームを動かす人。",
		theme: "lead",
	},
	{
		name: "庭師の見習い",
		emoji: "🌱",
		text: "小さな芽を見逃さず、時間をかけて大きく育てる人。",
		theme: "steady",
	},
];

export const calcChara3 = (date: SimpleDate) => ({
	inner: mod(dayGanzhi(date).index * 7 + date.month, 12),
	outer: mod(date.year * 5 + date.month * 3 + date.day, 12),
	past: mod(kinNumber(date) + lifePathNumber(date), 12),
});

export const chara3Method = (date: SimpleDate): MethodResult => {
	const { inner, outer, past } = calcChara3(date);
	const [i, o, p] = [CHARAS[inner], CHARAS[outer], CHARAS[past]];
	return {
		id: "chara3",
		name: "いまいまい3キャラ診断",
		emoji: "🎭",
		headline: `${i.emoji} ${i.name}`,
		tagline: `外の顔は${o.name}`,
		description: `素顔のあなたは「${i.name}」。${i.text}ただ、まわりからは「${o.name}」に見えているかも。${o.text}そして前世は「${p.name}」。${p.text}その記憶が、ふとした好みや得意なことに表れています。`,
		details: [
			{ label: "素顔", value: `${i.emoji} ${i.name}` },
			{ label: "外の顔", value: `${o.emoji} ${o.name}` },
			{ label: "前世", value: `${p.emoji} ${p.name}` },
		],
		notes: [
			"このアプリのオリジナル診断です。キャラクターと計算式は独自のものです。",
		],
		themes: inner === outer ? [i.theme] : [i.theme, o.theme],
	};
};
