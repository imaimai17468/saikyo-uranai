import { Label } from "@/shared/ui/label";

export type BirthdatePart = "year" | "month" | "day";

interface PartSelectProps {
  readonly part: BirthdatePart;
  readonly label: string;
  readonly blank: string;
  readonly value: string;
  readonly choices: readonly number[];
  readonly invalid: boolean;
  readonly describedBy: string;
  readonly className: string;
  readonly onBirthdateChange: (part: BirthdatePart, value: string) => void;
}

/** One of the birthdate's selects, with its label above it. */
export const PartSelect = ({
  part,
  label,
  blank,
  value,
  choices,
  invalid,
  describedBy,
  className,
  onBirthdateChange,
}: PartSelectProps) => (
  <div className={className}>
    <Label htmlFor={`birth-${part}`}>{label}</Label>
    <select
      id={`birth-${part}`}
      value={value}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      onChange={(event) => {
        onBirthdateChange(part, event.target.value);
      }}
      className="h-11 w-full min-w-0 rounded-md border border-input bg-transparent px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring aria-invalid:border-destructive"
    >
      <option value="">{blank}</option>
      {choices.map((choice) => (
        <option key={choice} value={choice}>
          {choice}
        </option>
      ))}
    </select>
  </div>
);
