import type { ReadingPoint } from "@/domain/fortune/reading.ts";

/** A section's points, each a short label over what it says. */
export const ReadingPoints = ({
  points,
}: {
  readonly points: readonly ReadingPoint[];
}) => (
  <dl className="flex flex-col gap-4 border-l border-border pl-4">
    {points.map((point) => (
      <div key={point.label} className="flex flex-col gap-1">
        <dt className="font-display">{point.label}</dt>
        <dd className="leading-relaxed text-muted-foreground">{point.text}</dd>
      </div>
    ))}
  </dl>
);
