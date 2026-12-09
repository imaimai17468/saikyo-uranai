import type { BasisEntry } from "@/domain/fortune/basis.ts";
import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import { ExportDialog } from "./export-dialog.tsx";
import { FormLink } from "./form-link.tsx";
import { LuckyList } from "./lucky-list.tsx";
import { NumberedSection } from "./numbered-section.tsx";
import { NUMERALS } from "./numerals.content.ts";
import { ReadingHero } from "./reading-hero.tsx";
import type { ReadingSheetProps } from "./reading-hero.tsx";
import { DISCLAIMER } from "./reading-page.content.ts";
import { ReadingPoints } from "./reading-points.tsx";
import { SectionOutlook } from "./section-outlook.tsx";
import type { ShareContent } from "./share-links.ts";
import { SharePanel } from "./share-panel.tsx";

export interface ReadingViewProps extends ReadingSheetProps {
  readonly basis: readonly BasisEntry[];
  readonly readOn: SimpleDate;
  readonly share: ShareContent;
}

/**
 * The reading: the sheet at the top, then each section in turn, the ways to
 * share it or keep it.
 */
export const ReadingView = ({
  basis,
  readOn,
  share,
  ...sheet
}: ReadingViewProps) => {
  const { reading } = sheet;
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-14 pb-16">
      <ReadingHero {...sheet} />

      <div className="flex flex-col gap-12">
        {reading.sections.map((section, index) => (
          <NumberedSection
            key={section.key}
            numeral={pick(NUMERALS, index)}
            title={section.title}
          >
            <p className="leading-loose">{section.body}</p>
            {section.points.length > 0 && (
              <ReadingPoints points={section.points} />
            )}
            {section.outlook.length > 0 && (
              <SectionOutlook text={section.outlook} />
            )}
          </NumberedSection>
        ))}
        <NumberedSection
          numeral={pick(NUMERALS, reading.sections.length)}
          title="ラッキー"
        >
          <LuckyList
            colorName={reading.lucky.colorName}
            colorHex={reading.lucky.colorHex}
            number={reading.lucky.number}
            item={reading.lucky.item}
          />
        </NumberedSection>
      </div>

      <SharePanel share={share}>
        <ExportDialog doc={{ ...sheet, basis, readOn, siteUrl: share.url }} />
      </SharePanel>

      <div className="flex justify-center">
        <FormLink>別の人を占う</FormLink>
      </div>

      <footer className="flex flex-col gap-3 text-center text-xs leading-relaxed text-balance text-muted-foreground">
        <p>{DISCLAIMER}</p>
        <p>
          漢字の画数データ: KANJIDIC2（© EDRDG, CC BY-SA 4.0）／ 天文計算:
          astronomy-engine（MIT License）
        </p>
      </footer>
    </div>
  );
};
