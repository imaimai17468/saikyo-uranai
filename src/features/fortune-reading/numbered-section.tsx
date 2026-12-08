import type { ReactNode } from "react";

interface NumberedSectionProps {
  readonly numeral: string;
  readonly title: string;
  readonly children: ReactNode;
}

/** A section of the reading, opened by its number in kanji. */
export const NumberedSection = ({
  numeral,
  title,
  children,
}: NumberedSectionProps) => (
  <section className="flex gap-5 sm:gap-8">
    <span
      aria-hidden="true"
      className="w-8 shrink-0 text-center font-display text-2xl leading-tight text-seal"
    >
      {numeral}
    </span>
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <h2 className="font-display text-xl leading-tight tracking-wider">
        {title}
      </h2>
      {children}
    </div>
  </section>
);
