/**
 * How far the astronomy searches look. Each window is a margin around a span
 * the Moon keeps to, so any value near it gives the same answer.
 */

/**
 * How many hours before a date the search for its lunar month starts: more
 * than the longest month (about 29.8 days), so the first new moon found falls
 * on or before the date, and less than two of the shortest.
 */
export const LUNATION_LOOKBACK_HOURS = 768;

/** How many days a search for the next new moon runs, more than a month. */
export const NEW_MOON_SEARCH_DAYS = 40;

/** How far past a new moon the search for the next one starts. */
export const PAST_NEW_MOON_DAYS = 1;
