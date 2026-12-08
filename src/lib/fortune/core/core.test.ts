import { describe, expect, test } from "vitest";
import { sunBoundaryOnDay } from "./astro";
import {
	formatJstTime,
	isValidDate,
	localDateToIso,
	parseIsoDate,
	toJstDate,
} from "./date";
import { calendarYearGanzhi, dayGanzhi, solarMonthOf } from "./ganzhi";
import { toLunarDate } from "./lunarCalendar";

describe("日付ユーティリティ", () => {
	test("閏年の2月29日は有効で、平年の2月29日は無効になる", () => {
		// Arrange & Act & Assert
		expect(isValidDate({ year: 2000, month: 2, day: 29 })).toBe(true);
		expect(isValidDate({ year: 1900, month: 2, day: 29 })).toBe(false);
		expect(isValidDate({ year: 2024, month: 2, day: 29 })).toBe(true);
	});

	test("YYYY-MM-DD 以外の文字列は null になる", () => {
		expect(parseIsoDate("2024-2-1")).toBeNull();
		expect(parseIsoDate("2023-02-29")).toBeNull();
		expect(parseIsoDate("1990-07-15")).toEqual({
			year: 1990,
			month: 7,
			day: 15,
		});
	});
});

describe("カレンダーの日付 → YYYY-MM-DD", () => {
	// どのタイムゾーンで実行しても、ローカルの 0 時・深夜・23:59 が前後の日にずれないこと
	// （CI は UTC、手元は JST。TZ=America/Los_Angeles でも確認している）
	test.each([
		[new Date(1990, 0, 15, 0, 0, 0), "1990-01-15"],
		[new Date(1990, 0, 15, 0, 30, 0), "1990-01-15"],
		[new Date(1990, 0, 15, 8, 59, 59), "1990-01-15"],
		[new Date(1990, 0, 15, 9, 0, 0), "1990-01-15"],
		[new Date(1990, 0, 15, 23, 59, 59), "1990-01-15"],
		[new Date(2001, 7, 1, 0, 0, 0), "2001-08-01"],
		[new Date(2024, 1, 29, 0, 0, 0), "2024-02-29"],
		[new Date(1999, 11, 31, 23, 59, 59), "1999-12-31"],
	])("%s は %s", (date, expected) => {
		expect(localDateToIso(date)).toBe(expected);
	});
});

describe("日干支", () => {
	// 参照: 万年暦の記載（1949-10-01 甲子、2000-01-01 戊午、2024-01-01 甲子）
	test.each([
		["1900-01-01", "甲戌"],
		["1949-10-01", "甲子"],
		["2000-01-01", "戊午"],
		["2024-01-01", "甲子"],
		["2024-02-29", "癸亥"],
		["2024-03-01", "甲子"],
	])("%s の日干支は %s", (iso, expected) => {
		const date = parseIsoDate(iso);
		if (!date) throw new Error("invalid");
		expect(dayGanzhi(date).label).toBe(expected);
	});
});

describe("年干支（暦年）", () => {
	test.each([
		[1984, "甲子"],
		[2000, "庚辰"],
		[2024, "甲辰"],
		[1900, "庚子"],
	])("%i 年は %s", (year, expected) => {
		expect(calendarYearGanzhi(year).label).toBe(expected);
	});
});

describe("節入り（太陽黄経）", () => {
	// 参照: 国立天文台 暦要項。2021年の立春は 2/3 23:59、2024年は 2/4 17:27
	test("2021年の立春は 2月3日 23時59分", () => {
		const boundary = sunBoundaryOnDay({ year: 2021, month: 2, day: 3 }, 30, 15);
		expect(boundary?.longitude).toBe(315);
		if (!boundary) throw new Error("no boundary");
		expect(toJstDate(boundary.moment)).toEqual({
			year: 2021,
			month: 2,
			day: 3,
		});
		expect(formatJstTime(boundary.moment)).toBe("23時59分");
	});

	test("2024年の立春は 2月4日 17時27分", () => {
		const boundary = sunBoundaryOnDay({ year: 2024, month: 2, day: 4 }, 30, 15);
		if (!boundary) throw new Error("no boundary");
		expect(formatJstTime(boundary.moment)).toBe("17時27分");
	});

	test("立春の前日は前年扱い・寅月より前になる", () => {
		const before = solarMonthOf({ year: 2024, month: 2, day: 3 });
		const after = solarMonthOf({ year: 2024, month: 2, day: 5 });
		expect(before.solarYear).toBe(2023);
		expect(before.monthIndex).toBe(11);
		expect(after.solarYear).toBe(2024);
		expect(after.monthIndex).toBe(0);
	});

	test("12月の子月は当年のまま", () => {
		const dec = solarMonthOf({ year: 1999, month: 12, day: 25 });
		expect(dec.solarYear).toBe(1999);
		expect(dec.monthIndex).toBe(10);
	});
});

describe("旧暦変換", () => {
	// 参照: 国立天文台 暦要項（旧暦の朔日と閏月）
	test.each([
		["2024-02-10", { month: 1, day: 1, isLeap: false }],
		["2000-02-05", { month: 1, day: 1, isLeap: false }],
		["1990-01-27", { month: 1, day: 1, isLeap: false }],
		["2024-09-17", { month: 8, day: 15, isLeap: false }],
		["2023-03-22", { month: 2, day: 1, isLeap: true }],
		["2020-05-23", { month: 4, day: 1, isLeap: true }],
		["2017-06-24", { month: 5, day: 1, isLeap: true }],
		["2014-10-24", { month: 9, day: 1, isLeap: true }],
		["2012-04-21", { month: 3, day: 1, isLeap: true }],
	])("%s は旧暦 %o", (iso, expected) => {
		const date = parseIsoDate(iso);
		if (!date) throw new Error("invalid");
		expect(toLunarDate(date)).toEqual(expected);
	});
});
