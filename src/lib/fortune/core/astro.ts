/**
 * 天文計算（太陽・月の黄経、朔、節気）
 *
 * 計算エンジンには astronomy-engine（MIT License, Don Cross）を使う。
 * VSOP87 / NOVAS 系の計算で、太陽黄経は秒角レベル、朔の時刻は数分以内の精度。
 * https://github.com/cosinekitty/astronomy
 *
 * 時刻の入力がないので、日付の境界判定は「その日の JST 0:00〜24:00 の間に
 * 境界の瞬間が入っているか」で行い、当日に境界がある場合はフラグを立てる。
 */
import {
	EclipticGeoMoon,
	SearchMoonPhase,
	SearchSunLongitude,
	SunPosition,
} from "astronomy-engine";
import { addDays, jstMoment, mod, type SimpleDate, toJstDate } from "./date";

/** 太陽の視黄経（度, 0〜360） */
export const sunLongitude = (moment: Date): number =>
	mod(SunPosition(moment).elon, 360);

/** 月の黄経（度, 0〜360） */
export const moonLongitude = (moment: Date): number =>
	mod(EclipticGeoMoon(moment).lon, 360);

/** その日に太陽が通過する「step 度ごとの境界（offset から）」 */
export type DayBoundary = {
	/** 境界の黄経（度） */
	longitude: number;
	/** 通過する瞬間 */
	moment: Date;
};

/**
 * JST のその日（0:00〜24:00）に、太陽黄経が offset + step*k の境界を通過するなら返す。
 * 例: 二十四節気の「節」(立春 315° など) は step=30, offset=15。
 *     星座の境目（中気）は step=30, offset=0。
 */
export const sunBoundaryOnDay = (
	date: SimpleDate,
	step: number,
	offset: number,
): DayBoundary | null => {
	const start = jstMoment(date, 0);
	const end = jstMoment(date, 24);
	const a = sunLongitude(start);
	let b = sunLongitude(end);
	if (b < a) b += 360;
	const k = Math.floor((a - offset) / step) + 1;
	const boundary = offset + step * k;
	if (boundary > b) return null;
	const longitude = mod(boundary, 360);
	const found = SearchSunLongitude(longitude, start, 2);
	if (!found) return null;
	return { longitude, moment: found.date };
};

/**
 * 太陽黄経が target 度になる瞬間を、from 以降 limitDays 日以内で探す。
 * 注: astronomy-engine は探索幅が広すぎると最初の解を飛ばすことがあるので、
 *     30° 先（約 31 日）までの探索に限定して使う。
 */
export const searchSunLongitude = (
	target: number,
	from: Date,
	limitDays = 40,
): Date => {
	const found = SearchSunLongitude(mod(target, 360), from, limitDays);
	if (!found) throw new Error("太陽黄経の探索に失敗しました");
	return found.date;
};

/** from 以降の最初の朔（新月）の瞬間 */
export const nextNewMoon = (from: Date): Date => {
	const found = SearchMoonPhase(0, from, 40);
	if (!found) throw new Error("朔の探索に失敗しました");
	return found.date;
};

/**
 * date（JST 暦日）以前で最も近い「朔の日」（JST 暦日）と、次の朔の日を返す。
 * 旧暦では朔を含む日が月の 1 日になる。
 */
export const lunationContaining = (
	date: SimpleDate,
): { start: SimpleDate; next: SimpleDate } => {
	let cursor = jstMoment(addDays(date, -32), 0);
	let start: SimpleDate | null = null;
	for (let i = 0; i < 4; i++) {
		const nm = nextNewMoon(cursor);
		const nmDate = toJstDate(nm);
		const nmDay = jstMoment(nmDate, 0).getTime();
		if (nmDay > jstMoment(date, 0).getTime()) {
			if (!start) break;
			return { start, next: nmDate };
		}
		start = nmDate;
		cursor = new Date(nm.getTime() + 86_400_000);
	}
	throw new Error("朔望月の特定に失敗しました");
};
