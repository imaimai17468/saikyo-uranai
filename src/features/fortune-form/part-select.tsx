import { Label } from "@/shared/ui/label";
import { SELECT_CLASS } from "./select-class.ts";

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
      className={SELECT_CLASS}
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
