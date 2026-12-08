import { Option, pipe, String } from "effect";

/**
 * A calendar day in Japan Standard Time, with no time of day. Every
 * calculation reads dates in this form, so the result does not depend on the
 * time zone the code runs in.
 */
export interface SimpleDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

/** The days from 1970-01-01 to 2000-01-01, where astronomy-engine counts from. */
const DAYS_TO_J2000 = 10_957;

/** Japan Standard Time is UTC+9 all year. */
const JST_OFFSET_HOURS = 9;

/** The remainder of `n / m` that is never negative. */
export const mod = (n: number, m: number): number => ((n % m) + m) % m;

const floorDiv = (n: number, m: number): number => Math.floor(n / m);

/**
 * The days from 1970-01-01 to the date, by the proleptic Gregorian calendar
 * (Howard Hinnant's `days_from_civil`).
 */
export const toDayNumber = ({ year, month, day }: SimpleDate): number => {
  const y = year - Number(month <= 2);
  const era = floorDiv(y, 400);
  const yearOfEra = y - era * 400;
  const shiftedMonth = mod(month + 9, 12);
  const dayOfYear = floorDiv(153 * shiftedMonth + 2, 5) + day - 1;
  const dayOfEra =
    yearOfEra * 365 +
    floorDiv(yearOfEra, 4) -
    floorDiv(yearOfEra, 100) +
    dayOfYear;
  return era * 146_097 + dayOfEra - 719_468;
};

/** The date `dayNumber` days after 1970-01-01 (Hinnant's `civil_from_days`). */
export const fromDayNumber = (dayNumber: number): SimpleDate => {
  const z = dayNumber + 719_468;
  const era = floorDiv(z, 146_097);
  const dayOfEra = z - era * 146_097;
  const yearOfEra = floorDiv(
    dayOfEra -
      floorDiv(dayOfEra, 1460) +
      floorDiv(dayOfEra, 36_524) -
      floorDiv(dayOfEra, 146_096),
    365
  );
  const dayOfYear =
    dayOfEra -
    (365 * yearOfEra + floorDiv(yearOfEra, 4) - floorDiv(yearOfEra, 100));
  const shiftedMonth = floorDiv(5 * dayOfYear + 2, 153);
  const day = dayOfYear - floorDiv(153 * shiftedMonth + 2, 5) + 1;
  const month = mod(shiftedMonth + 2, 12) + 1;
  const year = yearOfEra + era * 400 + Number(month <= 2);
  return { day, month, year };
};

export const isLeapYear = (year: number): boolean =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

const isSameDate = (a: SimpleDate, b: SimpleDate): boolean =>
  a.year === b.year && a.month === b.month && a.day === b.day;

/** Whether the three numbers name a day the calendar has. */
export const isValidDate = (date: SimpleDate): boolean =>
  Number.isInteger(date.year) &&
  Number.isInteger(date.month) &&
  Number.isInteger(date.day) &&
  date.month >= 1 &&
  date.month <= 12 &&
  date.day >= 1 &&
  isSameDate(fromDayNumber(toDayNumber(date)), date);

const ISO_DATE = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})$/u;

/** A `YYYY-MM-DD` string as a date, or none where it names no real day. */
export const parseIsoDate = (value: string): Option.Option<SimpleDate> =>
  pipe(
    Option.fromNullishOr(ISO_DATE.exec(value)?.groups),
    Option.map((groups) => ({
      day: Number(groups.day),
      month: Number(groups.month),
      year: Number(groups.year),
    })),
    Option.filter(isValidDate)
  );

const pad = (value: number, length: number): string =>
  String.padStart(length, "0")(`${value}`);

export const formatIsoDate = ({ year, month, day }: SimpleDate): string =>
  `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;

export const addDays = (date: SimpleDate, days: number): SimpleDate =>
  fromDayNumber(toDayNumber(date) + days);

/** `b - a` in days. */
export const diffDays = (a: SimpleDate, b: SimpleDate): number =>
  toDayNumber(b) - toDayNumber(a);

/** Negative where `a` comes before `b`, zero on the same day. */
export const compareDate = (a: SimpleDate, b: SimpleDate): number =>
  toDayNumber(a) - toDayNumber(b);

/**
 * The instant at `hour` o'clock JST on the date (24 is the next midnight), in
 * the unit astronomy-engine takes: days of Universal Time since
 * 2000-01-01T12:00Z.
 */
export const jstInstant = (date: SimpleDate, hour: number): number =>
  toDayNumber(date) - DAYS_TO_J2000 - 0.5 + (hour - JST_OFFSET_HOURS) / 24;

/** The JST calendar day an instant (in astronomy-engine's unit) falls on. */
export const jstDateOf = (instant: number): SimpleDate =>
  fromDayNumber(
    Math.floor(instant + 0.5 + JST_OFFSET_HOURS / 24) + DAYS_TO_J2000
  );

const MILLISECONDS_PER_DAY = 86_400_000;

/** The JST calendar day of an instant given in milliseconds since 1970-01-01T00:00Z. */
export const jstDateOfEpochMillis = (millis: number): SimpleDate =>
  jstDateOf(millis / MILLISECONDS_PER_DAY - DAYS_TO_J2000 - 0.5);

const MINUTES_PER_DAY = 1440;

/** The JST time of day of an instant as `H時MM分`, rounded to the minute. */
export const formatJstTime = (instant: number): string => {
  const minutes = mod(
    Math.round((instant + 0.5) * MINUTES_PER_DAY) + JST_OFFSET_HOURS * 60,
    MINUTES_PER_DAY
  );
  return `${floorDiv(minutes, 60)}時${pad(minutes % 60, 2)}分`;
};

/** Whether `date` falls after `today`. */
export const isAfter = (date: SimpleDate, today: SimpleDate): boolean =>
  compareDate(date, today) > 0;
