import { Array, pipe, String } from "effect";
import type { BasisEntry } from "@/domain/fortune/basis.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { Reading, ReadingSection } from "@/domain/fortune/reading.ts";
import { japaneseDate } from "./japanese-date.ts";
import { NUMERALS } from "./numerals.content.ts";
import { EXPORT_TEXTS } from "./reading-export.content.ts";
import { DISCLAIMER } from "./reading-page.content.ts";

/**
 * Whether an export carries who the reading is for. A reading handed to an AI
 * or to someone else leaves the name and the birthdate out.
 */
export type IdentityMode = "include" | "mask";

/** A reading as the result page holds it: who it is for, and when it was made. */
export interface ReadingRecord {
  readonly sei: string;
  readonly mei: string;
  readonly birthdate: SimpleDate;
  readonly reading: Reading;
  /** What each method gave, which the export lists beside the reading. */
  readonly basis: readonly BasisEntry[];
  /** The day the reading was made, in JST. */
  readonly readOn: SimpleDate;
}

/** Everything an export is made from, all of it already on the page. */
export interface ReadingExport extends ReadingRecord {
  readonly siteUrl: string;
}

const twoDigits = (n: number): string => `${n}`.padStart(2, "0");

/**
 * The file name an export is saved under, such as
 * `imaimai-uranai-2026-12-09.md`, so a reading saved each year sorts by the
 * day it was made. It never carries the name.
 */
export const exportFileName = (readOn: SimpleDate, extension: string): string =>
  `imaimai-uranai-${readOn.year}-${twoDigits(readOn.month)}-${twoDigits(readOn.day)}.${extension}`;

const identityLines = (
  doc: ReadingExport,
  identity: IdentityMode
): readonly string[] => {
  if (identity === "mask") {
    return [`> ${EXPORT_TEXTS.masked}`];
  }
  return [
    `- お名前: ${doc.sei} ${doc.mei}`,
    `- 生年月日: ${japaneseDate(doc.birthdate)}`,
  ];
};

const sectionLines = (
  section: ReadingSection,
  index: number
): readonly string[] => [
  `## ${pick(NUMERALS, index)} ${section.title}`,
  "",
  section.body,
  ...pipe(
    section.points,
    Array.map((point) => `- **${point.label}**: ${point.text}`),
    Array.match({
      onEmpty: (): readonly string[] => [],
      onNonEmpty: (points) => ["", ...points],
    })
  ),
  ...pipe(
    [section.outlook],
    Array.filter(String.isNonEmpty),
    Array.flatMap((outlook) => ["", `**これから**: ${outlook}`])
  ),
  "",
];

/**
 * The reading as Markdown: when and for which year it was made, the essence,
 * every section with its points and outlook, the lucky things, and what each
 * method gave. Headings keep the page's structure, so an AI reading it can
 * tell the sections apart. With `mask` nothing in it names the person or the
 * birthdate.
 */
export const readingMarkdown = (
  doc: ReadingExport,
  identity: IdentityMode
): string => {
  const { reading } = doc;
  return [
    `# ${EXPORT_TEXTS.heading}`,
    "",
    `- 鑑定日: ${japaneseDate(doc.readOn)}`,
    `- 対象年: ${doc.readOn.year}年`,
    ...identityLines(doc, identity),
    "",
    "## あなたの本質",
    "",
    `**${reading.title}**`,
    "",
    reading.catchphrase,
    "",
    `キーワード: ${reading.keywords.join("・")}`,
    "",
    reading.essence,
    "",
    `誕生日カラーは${reading.birthColor.name}で、${reading.birthColor.message}`,
    "",
    ...pipe(reading.sections, Array.flatMap(sectionLines)),
    `## ${pick(NUMERALS, reading.sections.length)} ラッキー`,
    "",
    `- 色: ${reading.lucky.colorName}`,
    `- 数: ${reading.lucky.number}`,
    `- もの: ${reading.lucky.item}`,
    "",
    "## 鑑定の根拠",
    "",
    EXPORT_TEXTS.basisNote,
    "",
    ...pipe(
      doc.basis,
      Array.map((entry) => `- **${entry.method}**: ${entry.result}`)
    ),
    "",
    "---",
    "",
    DISCLAIMER,
    "",
    `いまいまい占い ${doc.siteUrl}`,
    "",
  ].join("\n");
};
