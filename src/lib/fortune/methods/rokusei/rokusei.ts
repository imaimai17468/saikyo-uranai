/**
 * 六つ星の運命星（土星・金星・火星・天王星・木星・水星）
 *
 * ※「六星占術」は細木数子事務所の登録商標のため、このアプリでは名称を使わない。
 *   ここでは一般に知られている計算方法（干支暦にもとづく方式）だけを使い、
 *   12 年周期の各年の名前や解説文は使わずオリジナルの言葉で表す。
 *
 * 計算ルール（一般に公開されている「運命数 − 1 + 生まれ日 = 星数」と同じ結果になる）:
 * - 星数 = 生まれた日の六十干支の番号（甲子=1 … 癸亥=60）。
 *   検算: 1912-02-03 は 運命数44 − 1 + 3 = 46、日干支は己酉（46番）で一致。
 * - 運命星: 星数 1〜10=土星, 11〜20=金星, 21〜30=火星, 31〜40=天王星, 41〜50=木星, 51〜60=水星
 *   （六十干支の旬ごと。それぞれ天中殺が 戌亥・申酉・午未・辰巳・寅卯・子丑 にあたる）
 * - ＋／−: 生まれ年（暦年・1月1日区切り）の十二支が 子寅辰午申戌 なら＋、丑卯巳未酉亥 なら−。
 * - 注意の3年（一般に「大殺界」と呼ばれる時期）:
 *   天中殺の2支のうち ＋は前の支、−は後ろの支 を中心の年とし、その前後1年を加えた3年。
 *   例: 土星＋ → 酉・戌・亥年、土星− → 戌・亥・子年
 * - 生まれ年の十二支が中心の年と同じ人は、対になる星の性質もあわせ持つとされる（いわゆる霊合星）。
 */
import { mod, type SimpleDate } from "@/lib/fortune/core/date";
import {
	BRANCH_ANIMALS,
	BRANCHES,
	calendarYearGanzhi,
	dayGanzhi,
} from "@/lib/fortune/core/ganzhi";
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

export const ROKUSEI_STARS = [
	"土星",
	"金星",
	"火星",
	"天王星",
	"木星",
	"水星",
] as const;
/** 対になる星（土↔天王, 金↔木, 火↔水） */
const PAIR = [3, 4, 5, 0, 1, 2];

export type RokuseiRaw = {
	starNumber: number;
	star: number;
	plus: boolean;
	/** 注意の3年の十二支（前・中心・後） */
	cautionBranches: [number, number, number];
	doubleStar: boolean;
};

export const calcRokusei = (date: SimpleDate): RokuseiRaw => {
	const starNumber = dayGanzhi(date).index + 1;
	const star = Math.floor((starNumber - 1) / 10);
	const yearBranch = calendarYearGanzhi(date.year).branch;
	const plus = yearBranch % 2 === 0;
	// 天中殺の前の支: 土星=戌(10), 金星=申(8), 火星=午(6), 天王星=辰(4), 木星=寅(2), 水星=子(0)
	const center = mod(10 - 2 * star + (plus ? 0 : 1), 12);
	return {
		starNumber,
		star,
		plus,
		cautionBranches: [mod(center - 1, 12), center, mod(center + 1, 12)],
		doubleStar: yearBranch === center,
	};
};

/** today 以降で最初に始まる（または進行中の）注意の3年 */
export const nextCautionPeriod = (
	raw: RokuseiRaw,
	todayYear: number,
): { from: number; to: number; inProgress: boolean } => {
	for (let y = todayYear - 2; y < todayYear + 12; y++) {
		if (calendarYearGanzhi(y).branch === raw.cautionBranches[0]) {
			if (y + 2 < todayYear) continue;
			return { from: y, to: y + 2, inProgress: y <= todayYear };
		}
	}
	throw new Error("unreachable");
};

type StarText = { tagline: string; text: string; theme: ThemeKey };

/** 星ごとの解釈（オリジナル文言） */
const STAR_TEXTS: StarText[] = [
	{
		tagline: "理想を追う一匹狼",
		text: "高い理想と、ひとりでもやりとげる意志の強さを持つ人。妥協しない姿勢が信頼につながります。",
		theme: "steady",
	},
	{
		tagline: "楽しさを集める自由人",
		text: "好奇心旺盛で、楽しいことに敏感なムードメーカー。人生を味わいつくす力があります。",
		theme: "free",
	},
	{
		tagline: "情熱の個性派",
		text: "自分の世界を大事にする情熱家。好きなことへの集中力がずば抜けています。",
		theme: "express",
	},
	{
		tagline: "人なつこい天真爛漫",
		text: "誰とでも打ちとけられる人なつこさが魅力。まわりから自然と助けが集まります。",
		theme: "care",
	},
	{
		tagline: "まじめな努力家",
		text: "コツコツと信頼を積み上げる誠実な人。家族や仲間を大切にします。",
		theme: "steady",
	},
	{
		tagline: "スケールの大きな野心家",
		text: "大きな夢を描き、それを実現する行動力の人。リーダーとして輝きます。",
		theme: "lead",
	},
];

export const rokuseiMethod = (
	date: SimpleDate,
	today: SimpleDate,
): MethodResult => {
	const raw = calcRokusei(date);
	const t = STAR_TEXTS[raw.star];
	const name = `${ROKUSEI_STARS[raw.star]}${raw.plus ? "＋" : "−"}`;
	const period = nextCautionPeriod(raw, today.year);
	const branchText = raw.cautionBranches
		.map((b) => `${BRANCHES[b]}（${BRANCH_ANIMALS[b]}）`)
		.join("・");
	return {
		id: "rokusei",
		name: "六つ星の運命星",
		emoji: "🪐",
		headline: name,
		tagline: t.tagline,
		description: `${t.text}${period.inProgress ? `いまは${period.from}〜${period.to}年の「静養期」の中。大きな勝負より、準備と充電に向いた時期です。` : `次の「静養期」は${period.from}〜${period.to}年。その前に種まきをしておくと安心です。`}${raw.doubleStar ? `また、生まれ年が静養期の中心にあたるため、${ROKUSEI_STARS[PAIR[raw.star]]}の性質もあわせ持つタイプです。` : ""}`,
		details: [
			{ label: "運命星", value: name },
			{
				label: "星数",
				value: String(raw.starNumber),
				note: "生まれた日の干支の番号",
			},
			{
				label: "静養期の年",
				value: branchText,
				note: "一般に「大殺界」と呼ばれる時期にあたる3年",
			},
			{
				label: "次の静養期",
				value: `${period.from}〜${period.to}年${period.inProgress ? "（進行中）" : ""}`,
			},
			...(raw.doubleStar
				? [
						{
							label: "二重星",
							value: `${ROKUSEI_STARS[PAIR[raw.star]]}の性質もあわせ持つ`,
						},
					]
				: []),
		],
		notes: [
			"「六星占術」は登録商標のため、名称や独自の用語は使わず、一般に知られた計算方法だけを使っています。",
			"＋／−は生まれ年（1月1日区切り）の十二支で決めています。",
		],
		themes: [t.theme],
	};
};
