interface LuckyListProps {
  readonly colorName: string;
  readonly colorHex: string;
  readonly number: number;
  readonly item: string;
}

/** The lucky colour, number and item, side by side on a wide screen. */
export const LuckyList = ({
  colorName,
  colorHex,
  number,
  item,
}: LuckyListProps) => (
  <dl className="grid gap-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border">
    <div className="flex flex-col gap-1 sm:pr-4">
      <dt className="text-sm text-muted-foreground">色</dt>
      <dd className="flex items-center gap-2 font-display text-lg">
        <span
          aria-hidden="true"
          className="size-4 shrink-0 rounded-sm border border-border bg-(--swatch)"
          style={{ "--swatch": colorHex }}
        />
        {colorName}
      </dd>
    </div>
    <div className="flex flex-col gap-1 sm:px-4">
      <dt className="text-sm text-muted-foreground">数</dt>
      <dd className="font-mono text-lg">{number}</dd>
    </div>
    <div className="flex flex-col gap-1 sm:pl-4">
      <dt className="text-sm text-muted-foreground">もの</dt>
      <dd className="font-display text-lg">{item}</dd>
    </div>
  </dl>
);
