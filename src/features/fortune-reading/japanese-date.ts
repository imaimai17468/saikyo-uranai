import type { SimpleDate } from "@/domain/fortune/core/date.ts";

/** A date written as 「2026年12月9日」. */
export const japaneseDate = ({ year, month, day }: SimpleDate): string =>
  `${year}年${month}月${day}日`;

/** The birthdate as the page shows it, such as 「1990年1月15日生まれ」. */
export const birthdateLabel = (birthdate: SimpleDate): string =>
  `${japaneseDate(birthdate)}生まれ`;
