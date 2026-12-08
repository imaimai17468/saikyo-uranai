import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { pick } from "@/domain/fortune/core/pick.ts";
import type { Reading } from "@/domain/fortune/reading.ts";
import { FormLink } from "./form-link.tsx";
import { LuckyList } from "./lucky-list.tsx";
import { NumberedSection } from "./numbered-section.tsx";
import { NUMERALS } from "./numerals.content.ts";
import { ReadingHero } from "./reading-hero.tsx";

interface ReadingViewProps {
  readonly sei: string;
  readonly mei: string;
  readonly birthdate: SimpleDate;
  readonly reading: Reading;
}

/** The reading: the sheet at the top, then each section in turn. */
export const ReadingView = ({
  sei,
  mei,
  birthdate,
  reading,
}: ReadingViewProps) => (
  <div className="mx-auto flex w-full max-w-2xl flex-col gap-14 pb-16">
    <ReadingHero sei={sei} mei={mei} birthdate={birthdate} reading={reading} />

    <div className="flex flex-col gap-12">
      {reading.sections.map((section, index) => (
        <NumberedSection
          key={section.key}
          numeral={pick(NUMERALS, index)}
          title={section.title}
        >
          <p className="leading-loose">{section.body}</p>
          {section.points.length > 0 && (
            <ul className="flex flex-col gap-2 border-l border-border pl-4">
              {section.points.map((point) => (
                <li key={point} className="leading-relaxed">
                  {point}
                </li>
              ))}
            </ul>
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

    <div className="flex justify-center">
      <FormLink>別の人を占う</FormLink>
    </div>

    <footer className="text-center text-xs leading-relaxed text-muted-foreground">
      漢字の画数データ: KANJIDIC2（© EDRDG, CC BY-SA 4.0）／ 天文計算:
      astronomy-engine（MIT License）
    </footer>
  </div>
);
