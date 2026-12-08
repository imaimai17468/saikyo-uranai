/**
 * 旧暦（天保暦方式の太陰太陽暦）への変換
 *
 * ルール（国立天文台 暦Wiki「太陰太陽暦」に準拠）:
 * - 朔（新月）を含む日（JST）を月の 1 日とする。
 * - 中気（太陽黄経が 30° の倍数）を含む月に、その中気に対応する月名を付ける。
 *   雨水(330°)→正月, 春分(0°)→二月, 穀雨(30°)→三月 … 冬至(270°)→十一月, 大寒(300°)→十二月
 * - 中気を含まない月は閏月とし、前の月と同じ月名にする。
 *
 * 注: いわゆる「2033年問題」のような特殊ケース（1か月に中気が2つ入る等）は扱わない。
 *     1900〜2030 年の生年月日では結果に影響しない。
 */
import { lunationContaining, searchSunLongitude, sunLongitude } from "./astro";
import {
	compareDate,
	diffDays,
	jstMoment,
	mod,
	type SimpleDate,
	toJstDate,
} from "./date";

export type LunarDate = {
	/** 旧暦の月（1〜12） */
	month: number;
	/** 旧暦の日（1〜30） */
	day: number;
	/** 閏月かどうか */
	isLeap: boolean;
};

/** 中気の黄経（30° の倍数）から旧暦の月名を求める */
export const monthFromChuki = (longitude: number): number => {
	const m = mod(Math.round(longitude / 30) + 2, 12);
	return m === 0 ? 12 : m;
};

/** 新暦（JST 暦日）を旧暦に変換する */
export const toLunarDate = (date: SimpleDate): LunarDate => {
	const { start, next } = lunationContaining(date);
	const day = diffDays(start, date) + 1;

	// 月の初日 0:00 以降で最初に来る中気（次の 30° 境界）
	const startMoment = jstMoment(start, 0);
	const chukiLongitude = mod(
		Math.floor(sunLongitude(startMoment) / 30) * 30 + 30,
		360,
	);
	const chukiDate = toJstDate(searchSunLongitude(chukiLongitude, startMoment));
	const month = monthFromChuki(chukiLongitude);

	if (compareDate(chukiDate, next) < 0) {
		return { month, day, isLeap: false };
	}
	// 中気を含まない → 閏月（前月と同じ月名）
	return { month: month === 1 ? 12 : month - 1, day, isLeap: true };
};
