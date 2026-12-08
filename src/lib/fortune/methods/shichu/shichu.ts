/**
 * 四柱推命（年柱・月柱・日柱の三柱。時柱は出さない）
 *
 * 計算ルール:
 * - 年柱: 立春で切り替える。干支 = (立春基準の年 − 4) mod 60（1984年=甲子）。
 * - 月柱: 節入り（立春・啓蟄・清明…小寒）で切り替える。立春〜啓蟄前が寅月。
 *   月干は「五虎遁（ごこどん）」: 年干が甲・己 → 寅月は丙寅、乙・庚 → 戊寅、
 *   丙・辛 → 庚寅、丁・壬 → 壬寅、戊・癸 → 甲寅。以降は順に進む。
 * - 日柱: 日干支（core/ganzhi.ts）。日の境目は 0 時とする（23 時切り替えの流派もある）。
 * - 通変星: 日干から見た他の干の関係（五行の相生・相剋と陰陽の一致/不一致）。
 *     同じ五行: 比肩(同)/劫財(異)  日干が生む: 食神/傷官  日干が剋す: 偏財/正財
 *     日干を剋す: 偏官/正官        日干を生む: 偏印/印綬
 * - 中心星: 月支の蔵干（本気）の通変星。
 * - 大運は男女で順行・逆行が変わる（性別が必要）ため出さない。
 */
import { formatJstTime, type SimpleDate } from "@/lib/fortune/core/date";
import {
	BRANCH_ELEMENTS,
	BRANCHES,
	dayGanzhi,
	ELEMENTS,
	type Ganzhi,
	ganzhi,
	ganzhiIndexOf,
	SETSU_NAMES,
	STEM_READINGS,
	STEMS,
	solarMonthOf,
	stemElement,
} from "@/lib/fortune/core/ganzhi";
import type { MethodResult, ThemeKey } from "@/lib/fortune/types";

export const TSUHEN = [
	"比肩",
	"劫財",
	"食神",
	"傷官",
	"偏財",
	"正財",
	"偏官",
	"正官",
	"偏印",
	"印綬",
] as const;
export type Tsuhen = (typeof TSUHEN)[number];

/** 日干から見た other 干の通変星 */
export const tsuhenOf = (dayStem: number, otherStem: number): Tsuhen => {
	const rel = (stemElement(otherStem) - stemElement(dayStem) + 5) % 5;
	const samePolarity = dayStem % 2 === otherStem % 2;
	return TSUHEN[rel * 2 + (samePolarity ? 0 : 1)];
};

/** 十二支の蔵干・本気（子=癸, 丑=己, 寅=甲, 卯=乙, 辰=戊, 巳=丙, 午=丁, 未=己, 申=庚, 酉=辛, 戌=戊, 亥=壬） */
export const BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8] as const;

export type ShichuRaw = {
	year: Ganzhi;
	month: Ganzhi;
	day: Ganzhi;
	/** 年干・月干・中心星の通変星 */
	yearTsuhen: Tsuhen;
	monthTsuhen: Tsuhen;
	centerTsuhen: Tsuhen;
	/** 6 字の五行の数（木火土金水） */
	elementCounts: number[];
	/** その日に節入りがある場合（正午で判定） */
	setsuiri: { name: string; time: string } | null;
};

export const calcShichu = (date: SimpleDate): ShichuRaw => {
	const solar = solarMonthOf(date);
	const year = ganzhi(solar.solarYear - 4);
	const firstMonthStem = ((year.stem % 5) * 2 + 2) % 10; // 五虎遁
	const monthStem = (firstMonthStem + solar.monthIndex) % 10;
	const monthBranch = (2 + solar.monthIndex) % 12;
	const month = ganzhi(ganzhiIndexOf(monthStem, monthBranch));
	const day = dayGanzhi(date);

	const elementCounts = [0, 0, 0, 0, 0];
	for (const p of [year, month, day]) {
		elementCounts[stemElement(p.stem)]++;
		elementCounts[BRANCH_ELEMENTS[p.branch]]++;
	}

	return {
		year,
		month,
		day,
		yearTsuhen: tsuhenOf(day.stem, year.stem),
		monthTsuhen: tsuhenOf(day.stem, month.stem),
		centerTsuhen: tsuhenOf(day.stem, BRANCH_MAIN_STEM[month.branch]),
		elementCounts,
		setsuiri: solar.setsuiriToday
			? {
					name: SETSU_NAMES[solar.setsuiriToday.longitude] ?? "節入り",
					time: formatJstTime(solar.setsuiriToday.moment),
				}
			: null,
	};
};

type StemText = { nature: string; text: string; theme: ThemeKey };

/** 日干ごとの解釈（オリジナル文言） */
const DAY_STEM_TEXTS: StemText[] = [
	{
		nature: "大樹",
		text: "まっすぐ上へ伸びる大きな木。正義感が強く、一度決めたら曲げない頼もしさがあります。",
		theme: "lead",
	},
	{
		nature: "草花",
		text: "風にしなやかになびく草花。協調性が高く、どんな環境にもなじんで花を咲かせます。",
		theme: "care",
	},
	{
		nature: "太陽",
		text: "あたりを照らす太陽。明るくおおらかで、いるだけで場があたたかくなる人です。",
		theme: "express",
	},
	{
		nature: "灯火",
		text: "夜を照らすともしび。繊細で情が深く、身近な人を静かに温める力があります。",
		theme: "care",
	},
	{
		nature: "山",
		text: "動じない大きな山。包容力と安定感があり、まわりから頼りにされます。",
		theme: "steady",
	},
	{
		nature: "田畑",
		text: "作物を育てる畑。面倒見がよく、人や物事をじっくり育てる才能があります。",
		theme: "steady",
	},
	{
		nature: "鋼",
		text: "きたえられた鋼。行動力と決断力にすぐれ、困難にも正面から向き合います。",
		theme: "lead",
	},
	{
		nature: "宝石",
		text: "みがかれた宝石。美意識が高く繊細で、洗練されたものを生み出せる人です。",
		theme: "express",
	},
	{
		nature: "大海",
		text: "ひろがる大海。スケールが大きく自由で、知恵と行動力をあわせ持ちます。",
		theme: "free",
	},
	{
		nature: "雨露",
		text: "大地をうるおす雨。思慮深く、静かな観察力でものごとの本質を見抜きます。",
		theme: "insight",
	},
];

const TSUHEN_TEXTS: Record<Tsuhen, string> = {
	比肩: "自分のペースを守る独立心",
	劫財: "仲間と競い合って伸びる負けず嫌い",
	食神: "楽しむことから才能が育つおおらかさ",
	傷官: "鋭い感性と美意識",
	偏財: "人とお金を回す社交力",
	正財: "コツコツ堅実に積み上げる力",
	偏官: "スピードと行動力",
	正官: "責任感とまじめさ",
	偏印: "ひらめきと独自の発想",
	印綬: "学ぶ力と知性",
};

export const shichuMethod = (date: SimpleDate): MethodResult => {
	const raw = calcShichu(date);
	const dayStemText = DAY_STEM_TEXTS[raw.day.stem];
	const maxCount = Math.max(...raw.elementCounts);
	const strong = ELEMENTS.filter((_, i) => raw.elementCounts[i] === maxCount);
	const missing = ELEMENTS.filter((_, i) => raw.elementCounts[i] === 0);
	const notes = [
		"生まれた時刻がないため時柱は出していません（三柱で鑑定）。",
		"大運（10年ごとの運の流れ）は性別で順行・逆行が変わるため、このアプリでは出していません。",
		"日の切り替わりは0時としています。",
	];
	if (raw.setsuiri) {
		notes.unshift(
			`生まれた日に${raw.setsuiri.name}（${raw.setsuiri.time}ごろ）があります。正午生まれとして判定しているため、時刻によっては月柱${raw.setsuiri.name === "立春" ? "・年柱" : ""}が前の月のものになります。`,
		);
	}
	return {
		id: "shichu",
		name: "四柱推命",
		emoji: "📜",
		headline: `日干 ${STEMS[raw.day.stem]}（${dayStemText.nature}）`,
		tagline: `中心星 ${raw.centerTsuhen}`,
		description: `${dayStemText.text}中心星は${raw.centerTsuhen}で「${TSUHEN_TEXTS[raw.centerTsuhen]}」が持ち味。命式では${strong.join("・")}の気が強め${missing.length > 0 ? `、${missing.join("・")}の気は少なめなので意識して取り入れるとバランスが整います` : "で、五行がそろったバランス型です"}。`,
		details: [
			{
				label: "年柱",
				value: raw.year.label,
				note: `通変星 ${raw.yearTsuhen}`,
			},
			{
				label: "月柱",
				value: raw.month.label,
				note: `通変星 ${raw.monthTsuhen}`,
			},
			{
				label: "日柱",
				value: raw.day.label,
				note: `日干 ${STEMS[raw.day.stem]}（${STEM_READINGS[raw.day.stem]}）`,
			},
			{
				label: "中心星",
				value: raw.centerTsuhen,
				note: `月支${BRANCHES[raw.month.branch]}の蔵干から`,
			},
			{
				label: "五行のバランス",
				value: ELEMENTS.map((e, i) => `${e}${raw.elementCounts[i]}`).join(" "),
			},
		],
		notes,
		themes: [dayStemText.theme],
	};
};
