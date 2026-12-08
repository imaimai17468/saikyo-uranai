/**
 * 干支（十干・十二支・六十干支）と節入り
 *
 * - 日干支: 1900-01-01 を「甲戌」（六十干支の 11 番目、0 始まりで 10）として連続で数える。
 *   検算: 1949-10-01 = 甲子、2000-01-01 = 戊午（いずれも万年暦の記載と一致）。
 * - 年干支（暦の年）: 西暦 4 年 = 甲子 として (year - 4) mod 60。1984 年 = 甲子。
 * - 四柱推命・九星気学の「年」は立春（太陽黄経 315°）で切り替わる。
 * - 月（節月）は「節」（太陽黄経 315° から 30° ごと）で切り替わり、立春からが寅月。
 *
 * 時刻の入力がないため、節入り当日は「正午（12:00 JST）生まれ」とみなして判定し、
 * 当日に節入りがあることを結果に明記する。
 */
import { type DayBoundary, sunBoundaryOnDay, sunLongitude } from "./astro";
import { diffDays, jstMoment, mod, type SimpleDate } from "./date";

export const STEMS = [
	"甲",
	"乙",
	"丙",
	"丁",
	"戊",
	"己",
	"庚",
	"辛",
	"壬",
	"癸",
] as const;

export const STEM_READINGS = [
	"きのえ",
	"きのと",
	"ひのえ",
	"ひのと",
	"つちのえ",
	"つちのと",
	"かのえ",
	"かのと",
	"みずのえ",
	"みずのと",
] as const;

export const BRANCHES = [
	"子",
	"丑",
	"寅",
	"卯",
	"辰",
	"巳",
	"午",
	"未",
	"申",
	"酉",
	"戌",
	"亥",
] as const;

export const BRANCH_ANIMALS = [
	"ねずみ",
	"うし",
	"とら",
	"うさぎ",
	"たつ",
	"へび",
	"うま",
	"ひつじ",
	"さる",
	"とり",
	"いぬ",
	"いのしし",
] as const;

/** 五行（木火土金水） */
export const ELEMENTS = ["木", "火", "土", "金", "水"] as const;
export type Element = (typeof ELEMENTS)[number];

/** 十干の五行（甲乙=木, 丙丁=火, 戊己=土, 庚辛=金, 壬癸=水） */
export const stemElement = (stem: number): number => Math.floor(stem / 2);

/** 十二支の五行（寅卯=木, 巳午=火, 申酉=金, 亥子=水, 辰未戌丑=土） */
export const BRANCH_ELEMENTS = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4] as const;

/** 六十干支の番号（0=甲子 … 59=癸亥） */
export type Ganzhi = {
	index: number;
	stem: number;
	branch: number;
	label: string;
};

export const ganzhi = (index: number): Ganzhi => {
	const i = mod(index, 60);
	const stem = i % 10;
	const branch = i % 12;
	return { index: i, stem, branch, label: `${STEMS[stem]}${BRANCHES[branch]}` };
};

/** 十干と十二支から六十干支の番号を求める */
export const ganzhiIndexOf = (stem: number, branch: number): number => {
	for (let i = 0; i < 60; i++) {
		if (i % 10 === stem && i % 12 === branch) return i;
	}
	throw new Error("存在しない干支の組み合わせです");
};

const DAY_ANCHOR: SimpleDate = { year: 1900, month: 1, day: 1 };
const DAY_ANCHOR_INDEX = 10; // 甲戌

/** 日干支 */
export const dayGanzhi = (date: SimpleDate): Ganzhi =>
	ganzhi(diffDays(DAY_ANCHOR, date) + DAY_ANCHOR_INDEX);

/** 暦の年（1/1 区切り）の干支 */
export const calendarYearGanzhi = (year: number): Ganzhi => ganzhi(year - 4);

/** 節月の情報 */
export type SolarMonth = {
	/** 立春基準の年（立春前なら前年） */
	solarYear: number;
	/** 節月（0=寅月(立春〜) … 11=丑月(小寒〜)） */
	monthIndex: number;
	/** その日に節入りがあれば、その情報 */
	setsuiriToday: DayBoundary | null;
};

/** 節の名前（黄経 → 名前） */
export const SETSU_NAMES: Record<number, string> = {
	315: "立春",
	345: "啓蟄",
	15: "清明",
	45: "立夏",
	75: "芒種",
	105: "小暑",
	135: "立秋",
	165: "白露",
	195: "寒露",
	225: "立冬",
	255: "大雪",
	285: "小寒",
};

/**
 * 節月と立春基準の年を求める（正午生まれとみなす）
 */
export const solarMonthOf = (date: SimpleDate): SolarMonth => {
	const lon = sunLongitude(jstMoment(date, 12));
	const monthIndex = Math.floor(mod(lon - 315, 360) / 30);
	// 1〜2月で寅月より前（子月・丑月）なら前年扱い
	const solarYear =
		date.month <= 2 && monthIndex >= 10 ? date.year - 1 : date.year;
	return {
		solarYear,
		monthIndex,
		setsuiriToday: sunBoundaryOnDay(date, 30, 15),
	};
};
