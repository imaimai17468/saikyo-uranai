/**
 * 西洋占星術（太陽星座・月星座）
 *
 * - 太陽星座: 太陽の視黄経を 30° ずつ 12 サインに分ける（0°=牡羊座）。
 *   星座の境目は年によって 1 日前後ずれるので、固定の日付表ではなく実際の太陽黄経で判定する。
 *   時刻がないため正午（JST）生まれとみなし、その日のうちに境目を通過する場合は
 *   「時刻によっては隣の星座」と明記する。
 * - 月星座: 月は 1 日に約 13° 動くため、生まれた日の 0:00〜24:00 の範囲で月が通るサインを出す。
 *   途中でサインが変わる日は 2 つの候補を「おおよそ」として示す。
 */
import {
	moonLongitude,
	sunBoundaryOnDay,
	sunLongitude,
} from "@/lib/fortune/core/astro";
import {
	formatJstTime,
	jstMoment,
	type SimpleDate,
} from "@/lib/fortune/core/date";
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

export const SIGNS = [
	"牡羊座",
	"牡牛座",
	"双子座",
	"蟹座",
	"獅子座",
	"乙女座",
	"天秤座",
	"蠍座",
	"射手座",
	"山羊座",
	"水瓶座",
	"魚座",
] as const;

type SignText = {
	element: string;
	tagline: string;
	text: string;
	moon: string;
	theme: ThemeKey;
};

/** 星座ごとの解釈（オリジナル文言） */
const SIGN_TEXTS: SignText[] = [
	{
		element: "火",
		tagline: "思い立ったら即スタート",
		text: "新しいことに一番乗りで飛び込む勇気の人。迷うより動いて答えを見つけます。",
		moon: "気持ちの切りかえが早く、落ちこんでもすぐ立ち直れる",
		theme: "lead",
	},
	{
		element: "地",
		tagline: "五感で味わう安定の人",
		text: "心地よいもの・本物を見抜くセンスがあり、マイペースに確かなものを育てます。",
		moon: "おいしいご飯とゆっくり眠ることで心が満たされる",
		theme: "steady",
	},
	{
		element: "風",
		tagline: "好奇心のアンテナ",
		text: "情報と会話が大好きで、頭の回転が速い人。軽やかさが周囲に新しい風を運びます。",
		moon: "おしゃべりや新しい情報で気分がリフレッシュする",
		theme: "free",
	},
	{
		element: "水",
		tagline: "ふところの深い守り手",
		text: "身内や仲間を家族のように大切にする人。安心できる居場所をつくる才能があります。",
		moon: "大切な人と一緒にいると心が安定する",
		theme: "care",
	},
	{
		element: "火",
		tagline: "舞台に立つ主役",
		text: "自分らしさを堂々と表現できる人。あなたが楽しむ姿が、まわりの元気になります。",
		moon: "認められたり、ほめられたりすると心が満たされる",
		theme: "express",
	},
	{
		element: "地",
		tagline: "こまやかな職人",
		text: "細かいところまで気がつき、物事をきれいに整える人。役に立つことに喜びを感じます。",
		moon: "部屋や予定が整っていると落ちつく",
		theme: "steady",
	},
	{
		element: "風",
		tagline: "調和のデザイナー",
		text: "人との距離感とバランス感覚がすぐれた人。美しいものと公平さを大切にします。",
		moon: "人と気持ちよく関われていると心がおだやか",
		theme: "care",
	},
	{
		element: "水",
		tagline: "深く愛する探究者",
		text: "ひとつのことを深く掘り下げる集中力の人。信じたものへの愛情はとても強いです。",
		moon: "心から信頼できる人がいると安心できる",
		theme: "insight",
	},
	{
		element: "火",
		tagline: "遠くを目指す冒険家",
		text: "広い世界へ飛び出したい自由な人。学びや旅が人生のエネルギーになります。",
		moon: "新しい場所や学びにふれると気分が晴れる",
		theme: "free",
	},
	{
		element: "地",
		tagline: "山を登る努力家",
		text: "目標に向かって一歩ずつ進む粘り強い人。時間をかけるほど実力が評価されます。",
		moon: "やるべきことをやり終えたときにほっとする",
		theme: "steady",
	},
	{
		element: "風",
		tagline: "未来をひらく発明家",
		text: "常識にとらわれない発想の人。仲間とアイデアを広げるのが得意です。",
		moon: "自分のペースや自由が守られていると落ちつく",
		theme: "free",
	},
	{
		element: "水",
		tagline: "やさしい夢見人",
		text: "人の痛みに寄りそえる共感力の人。想像力と感受性が豊かです。",
		moon: "音楽や物語など、想像の世界にひたると癒される",
		theme: "care",
	},
];

const signOf = (lon: number): number => Math.floor(lon / 30) % 12;

export type WesternRaw = {
	sun: number;
	/** その日に太陽が隣のサインへ移る場合の移動先と時刻 */
	sunCusp: { to: number; time: string } | null;
	/** 月のサイン（0:00 と 24:00 で違えば 2 つ） */
	moon: number[];
};

export const calcWestern = (date: SimpleDate): WesternRaw => {
	const sun = signOf(sunLongitude(jstMoment(date, 12)));
	const boundary = sunBoundaryOnDay(date, 30, 0);
	const sunCusp = boundary
		? {
				to: signOf(boundary.longitude + 0.5),
				time: formatJstTime(boundary.moment),
			}
		: null;
	// 境目が当日ある場合、移動前／後のどちらかが sun と異なる
	const moonStart = signOf(moonLongitude(jstMoment(date, 0)));
	const moonEnd = signOf(moonLongitude(jstMoment(date, 24)));
	const moon = moonStart === moonEnd ? [moonStart] : [moonStart, moonEnd];
	return { sun, sunCusp, moon };
};

export const westernMethod = (date: SimpleDate): MethodResult => {
	const raw = calcWestern(date);
	const t = SIGN_TEXTS[raw.sun];
	const moonNames = raw.moon.map((m) => SIGNS[m]).join(" または ");
	const moonText = raw.moon.map((m) => SIGN_TEXTS[m].moon).join("／");
	const notes = [
		"生まれた時刻がないため、太陽星座は正午生まれとして判定しています。",
		raw.moon.length > 1
			? "月星座は、生まれた日のうちに月がサインを移動するため2つの候補を出しています（おおよそ）。"
			: "月星座は生まれた日の0時〜24時の月の位置から出した、おおよその結果です。",
	];
	if (raw.sunCusp) {
		const other =
			raw.sunCusp.to === raw.sun ? (raw.sun + 11) % 12 : raw.sunCusp.to;
		notes.unshift(
			`この日は ${raw.sunCusp.time} ごろに太陽が星座の境目を通過します。生まれた時刻によっては${SIGNS[other]}になります。`,
		);
	}
	return {
		id: "western",
		name: "西洋占星術",
		emoji: [..."♈♉♊♋♌♍♎♏♐♑♒♓"][raw.sun],
		headline: SIGNS[raw.sun],
		tagline: `${t.tagline}（${t.element}のサイン）`,
		description: `${t.text}月星座は${moonNames}（おおよそ）。心の中では「${moonText}」タイプです。`,
		details: [
			{
				label: "太陽星座",
				value: SIGNS[raw.sun],
				note: `${t.element}のエレメント`,
			},
			{ label: "月星座（おおよそ）", value: moonNames },
		],
		notes,
		themes: [t.theme],
	};
};
