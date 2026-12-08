import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import type { Reading } from "@/domain/fortune/reading.ts";
import { birthdateLabel } from "./birthdate-label.ts";
import { FormLink } from "./form-link.tsx";
import { LuckyList } from "./lucky-list.tsx";

interface ReadingViewProps {
  readonly sei: string;
  readonly mei: string;
  readonly birthdate: SimpleDate;
  readonly reading: Reading;
}

/** The reading: who it is for, the birth colour, the essence and each section. */
export const ReadingView = ({
  sei,
  mei,
  birthdate,
  reading,
}: ReadingViewProps) => (
  <div className="mx-auto flex w-full max-w-2xl flex-col gap-12 pb-16">
    <section aria-label="あなたの本質" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">
          {sei} {mei} さん
        </h1>
        <p className="text-sm text-muted-foreground">
          {birthdateLabel(birthdate)}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="size-12 shrink-0 rounded-full border bg-(--swatch)"
          style={{ "--swatch": reading.birthColor.hex }}
        />
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">あなたの誕生日カラー</p>
          <p className="text-lg font-semibold">{reading.birthColor.name}</p>
          <p className="text-sm text-muted-foreground">
            {reading.birthColor.message}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-muted-foreground">{reading.catchphrase}</p>
        <h2 className="text-2xl font-semibold tracking-tight text-balance">
          {reading.title}
        </h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {reading.keywords.map((keyword) => (
            <li key={keyword}>#{keyword}</li>
          ))}
        </ul>
        <p className="leading-loose">{reading.essence}</p>
      </div>
    </section>

    {reading.sections.map((section) => (
      <section key={section.key} className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{section.title}</h2>
        <p className="leading-loose">{section.body}</p>
        {section.points.length > 0 && (
          <ul className="flex list-disc flex-col gap-1 pl-5">
            {section.points.map((point) => (
              <li key={point} className="leading-relaxed">
                {point}
              </li>
            ))}
          </ul>
        )}
      </section>
    ))}

    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">ラッキー</h2>
      <LuckyList
        colorName={reading.lucky.colorName}
        colorHex={reading.lucky.colorHex}
        number={reading.lucky.number}
        item={reading.lucky.item}
      />
    </section>

    <div className="flex justify-center">
      <FormLink>別の人を占う</FormLink>
    </div>

    <footer className="text-center text-xs leading-relaxed text-muted-foreground">
      漢字の画数データ: KANJIDIC2（© EDRDG, CC BY-SA 4.0）／ 天文計算:
      astronomy-engine（MIT License）
    </footer>
  </div>
);
