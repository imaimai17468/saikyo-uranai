import type { SimpleDate } from "@/domain/fortune/core/date.ts";
import { dayChoices, yearChoices } from "./form-values.ts";
import { PartSelect } from "./part-select.tsx";
import type { BirthdatePart } from "./part-select.tsx";

interface BirthdateSelectProps {
  readonly year: string;
  readonly month: string;
  readonly day: string;
  readonly today: SimpleDate;
  readonly invalid: boolean;
  readonly describedBy: string;
  readonly onBirthdateChange: (part: BirthdatePart, value: string) => void;
}

const MONTHS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** Three selects for the birth year, month and day, labelled in Japanese whatever the browser's language. */
export const BirthdateSelect = ({
  year,
  month,
  day,
  today,
  invalid,
  describedBy,
  onBirthdateChange,
}: BirthdateSelectProps) => (
  <fieldset>
    <legend className="text-sm font-medium">生年月日</legend>
    <div className="grid grid-cols-4 gap-3 pt-2">
      <PartSelect
        part="year"
        label="年"
        blank="----"
        value={year}
        choices={yearChoices(today)}
        invalid={invalid}
        describedBy={describedBy}
        className="col-span-2 flex flex-col gap-1"
        onBirthdateChange={onBirthdateChange}
      />
      <PartSelect
        part="month"
        label="月"
        blank="--"
        value={month}
        choices={MONTHS}
        invalid={invalid}
        describedBy={describedBy}
        className="flex flex-col gap-1"
        onBirthdateChange={onBirthdateChange}
      />
      <PartSelect
        part="day"
        label="日"
        blank="--"
        value={day}
        choices={dayChoices(year, month)}
        invalid={invalid}
        describedBy={describedBy}
        className="flex flex-col gap-1"
        onBirthdateChange={onBirthdateChange}
      />
    </div>
  </fieldset>
);
