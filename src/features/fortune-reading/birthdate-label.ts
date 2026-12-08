import type { SimpleDate } from "@/domain/fortune/core/date.ts";

/** The birthdate as the page shows it, such as 「1990年1月15日生まれ」. */
export const birthdateLabel = ({ year, month, day }: SimpleDate): string =>
  `${year}年${month}月${day}日生まれ`;
