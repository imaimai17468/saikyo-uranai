/**
 * 日付ユーティリティ
 *
 * 占いの計算はすべて「日本時間（JST, UTC+9）の暦日」を基準に行う。
 * ブラウザやサーバーのタイムゾーンに左右されないよう、Date は UTC として扱う。
 */

/** 年月日だけを持つ日付（時刻なし） */
export type SimpleDate = {
	year: number;
	month: number;
	day: number;
};

const MS_PER_DAY = 86_400_000;
const JST_OFFSET_HOURS = 9;

/** 閏年判定（グレゴリオ暦） */
export const isLeapYear = (year: number): boolean =>
	(year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

/** 実在する日付かどうか */
export const isValidDate = ({ year, month, day }: SimpleDate): boolean => {
	if (!Number.isInteger(year) || !Number.isInteger(month)) return false;
	if (!Number.isInteger(day) || month < 1 || month > 12 || day < 1)
		return false;
	const d = new Date(Date.UTC(year, month - 1, day));
	return d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
};

/** "YYYY-MM-DD" を SimpleDate に変換する。不正な値なら null */
export const parseIsoDate = (value: string): SimpleDate | null => {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
	if (!m) return null;
	const date = { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
	return isValidDate(date) ? date : null;
};

/** SimpleDate を "YYYY-MM-DD" に変換する */
export const formatIsoDate = ({ year, month, day }: SimpleDate): string =>
	`${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

/** 1970-01-01 からの通算日数（暦日の差を取るための整数） */
export const toDayNumber = ({ year, month, day }: SimpleDate): number =>
	Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY);

/** 通算日数から SimpleDate に戻す */
export const fromDayNumber = (dayNumber: number): SimpleDate => {
	const d = new Date(dayNumber * MS_PER_DAY);
	return {
		year: d.getUTCFullYear(),
		month: d.getUTCMonth() + 1,
		day: d.getUTCDate(),
	};
};

/** 日数を足す */
export const addDays = (date: SimpleDate, days: number): SimpleDate =>
	fromDayNumber(toDayNumber(date) + days);

/** 2つの日付の差（b - a）を日数で返す */
export const diffDays = (a: SimpleDate, b: SimpleDate): number =>
	toDayNumber(b) - toDayNumber(a);

/** JST の指定時刻（時単位、24 で翌日 0 時）を表す Date を返す */
export const jstMoment = (date: SimpleDate, hour = 0): Date =>
	new Date(
		Date.UTC(date.year, date.month - 1, date.day) +
			(hour - JST_OFFSET_HOURS) * 3_600_000,
	);

/** Date（瞬間）が JST で何月何日にあたるか */
export const toJstDate = (moment: Date): SimpleDate => {
	const shifted = new Date(moment.getTime() + JST_OFFSET_HOURS * 3_600_000);
	return {
		year: shifted.getUTCFullYear(),
		month: shifted.getUTCMonth() + 1,
		day: shifted.getUTCDate(),
	};
};

/** 日付の比較（a < b なら負、等しければ 0） */
export const compareDate = (a: SimpleDate, b: SimpleDate): number =>
	toDayNumber(a) - toDayNumber(b);

/** 正の剰余 */
export const mod = (n: number, m: number): number => ((n % m) + m) % m;

/** 「H時M分」形式（JST、分は四捨五入） */
export const formatJstTime = (moment: Date): string => {
	const rounded = Math.round(moment.getTime() / 60_000) * 60_000;
	const shifted = new Date(rounded + JST_OFFSET_HOURS * 3_600_000);
	return `${shifted.getUTCHours()}時${String(shifted.getUTCMinutes()).padStart(2, "0")}分`;
};

/**
 * カレンダーで選ばれた Date（ブラウザのローカル時刻の 0 時）を、そのまま暦日の "YYYY-MM-DD" にする。
 * toISOString() は UTC に直すため、日本時間の 0 時は前日になってしまう。必ずローカルの年月日を使う。
 */
export const localDateToIso = (date: Date): string =>
	formatIsoDate({
		year: date.getFullYear(),
		month: date.getMonth() + 1,
		day: date.getDate(),
	});
