interface LuckyListProps {
  readonly colorName: string;
  readonly colorHex: string;
  readonly number: number;
  readonly item: string;
}

/** The lucky colour, number and item. */
export const LuckyList = ({
  colorName,
  colorHex,
  number,
  item,
}: LuckyListProps) => (
  <dl className="grid gap-4 sm:grid-cols-3">
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">ラッキーカラー</dt>
      <dd className="flex items-center gap-2 font-medium">
        <span
          aria-hidden="true"
          className="size-4 shrink-0 rounded-full border bg-(--swatch)"
          style={{ "--swatch": colorHex }}
        />
        {colorName}
      </dd>
    </div>
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">ラッキーナンバー</dt>
      <dd className="font-medium">{number}</dd>
    </div>
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">ラッキーアイテム</dt>
      <dd className="font-medium">{item}</dd>
    </div>
  </dl>
);
