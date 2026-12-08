import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import type { Reading } from "@/domain/fortune/reading.ts";
import { birthdateLabel } from "./birthdate-label.ts";

/** Who a reading is for, and the reading. */
export interface ReadingSheetProps {
  readonly sei: string;
  readonly mei: string;
  readonly birthdate: SimpleDate;
  readonly reading: Reading;
}

/**
 * The top of the reading, drawn as one sheet that fits a phone's screen, so a
 * screenshot of it carries who it is for, the birth colour and the essence.
 */
export const ReadingHero = ({
  sei,
  mei,
  birthdate,
  reading,
}: ReadingSheetProps) => (
  <section
    aria-label="あなたの本質"
    className="flex flex-col gap-8 rounded-sm border border-border bg-card px-6 py-8 sm:px-10 sm:py-10"
  >
    <div className="flex items-start justify-between gap-6">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="text-sm tracking-widest text-muted-foreground">
          {birthdateLabel(birthdate)}
        </p>
        <h1 className="flex flex-wrap items-baseline gap-x-2 font-display text-3xl leading-tight tracking-wider sm:text-4xl">
          <span className="whitespace-nowrap">
            {sei} {mei}
          </span>
          <span className="text-base sm:text-lg">さん</span>
        </h1>
      </div>
      <div className="flex w-24 shrink-0 flex-col items-center gap-1 text-center">
        <span
          aria-hidden="true"
          className="size-14 rounded-sm border border-border bg-(--swatch)"
          style={{ "--swatch": reading.birthColor.hex }}
        />
        <span className="text-xs text-muted-foreground">誕生日カラー</span>
        <span className="font-display text-sm leading-snug">
          {reading.birthColor.name}
        </span>
      </div>
    </div>

    <div className="flex flex-col gap-3">
      <p className="font-display text-lg text-muted-foreground">
        {reading.catchphrase}
      </p>
      <h2 className="font-display text-3xl leading-snug text-balance">
        {reading.title}
      </h2>
      <p className="text-sm tracking-widest text-muted-foreground">
        {reading.keywords.join("・")}
      </p>
    </div>

    <p className="leading-loose">{reading.essence}</p>

    <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {reading.birthColor.name}は、{reading.birthColor.message}
      </p>
      <p className="shrink-0 self-end font-display text-sm tracking-widest text-seal">
        いまいまい占い
      </p>
    </div>
  </section>
);
