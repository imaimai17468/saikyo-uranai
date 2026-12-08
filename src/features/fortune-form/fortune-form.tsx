import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { PageTitle } from "@/shared/ui/page-title/page-title";
import { BirthdateSelect } from "./birthdate-select.tsx";
import { FieldMessage } from "./field-message.tsx";
import type { FormPageProps } from "./form-page.server.ts";
import {
  birthdateValue,
  formProblems,
  messageFor,
  shownProblems,
  strokesValue,
  unknownCharsIn,
} from "./form-values.ts";
import type { FormValues } from "./form-values.ts";
import { checkAfterPause } from "./pause-timer.ts";
import { StrokeCard } from "./stroke-card.tsx";

const EMPTY_VALUES: FormValues = {
  day: "",
  mei: "",
  month: "",
  sei: "",
  strokes: {},
  year: "",
};

/** How long typing has to pause after a commit before the name is checked for unknown characters. */
const UNKNOWN_CHAR_CHECK_DELAY_MS = 800;

/**
 * The form on the home page. It sends a plain GET to `/result`, so the result
 * opens as an ordinary page load whether or not the page has hydrated.
 */
export const FortuneForm = ({ today }: FormPageProps) => {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [submitted, setSubmitted] = useState(false);
  const [composing, setComposing] = useState(false);
  const [checkedNameText, setCheckedNameText] = useState("");
  const nameText = `${values.sei}${values.mei}`;

  // Synchronize the checked name with the typed one once typing pauses, and
  // never while an IME is composing, so a passing romaji letter raises no card.
  useEffect(
    () =>
      checkAfterPause(composing, UNKNOWN_CHAR_CHECK_DELAY_MS, () => {
        setCheckedNameText(nameText);
      }),
    [nameText, composing]
  );

  const unknownChars = unknownCharsIn(checkedNameText);
  const problems = shownProblems(submitted, values, today);
  const strokes = strokesValue(values);

  const update = (patch: Partial<FormValues>) => {
    setValues((current) => ({ ...current, ...patch }));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    setCheckedNameText(nameText);
    setSubmitted(true);
    if (formProblems(values, today).length > 0) {
      event.preventDefault();
    }
  };

  const checkName = () => {
    if (!composing) {
      setCheckedNameText(nameText);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-10 pb-16">
      <div className="flex flex-col gap-3">
        <PageTitle>いまいまい占い</PageTitle>
        <p className="leading-relaxed text-muted-foreground">
          姓名と生年月日から、あなたの本質と運気の流れを鑑定します。
        </p>
      </div>
      <form
        action="/result"
        method="get"
        noValidate
        onSubmit={handleSubmit}
        onCompositionStart={() => {
          setComposing(true);
        }}
        onCompositionEnd={() => {
          setComposing(false);
        }}
        className="flex flex-col gap-6"
      >
        <div className="grid grid-cols-2 items-start gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="sei">姓</Label>
            <Input
              id="sei"
              name="sei"
              placeholder="山田"
              autoComplete="family-name"
              value={values.sei}
              aria-invalid={messageFor(problems, "sei") !== null}
              aria-describedby="sei-message"
              onChange={(event) => {
                update({ sei: event.target.value });
              }}
              onBlur={checkName}
              className="h-11"
            />
            <FieldMessage
              id="sei-message"
              message={messageFor(problems, "sei")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="mei">名</Label>
            <Input
              id="mei"
              name="mei"
              placeholder="花子"
              autoComplete="given-name"
              value={values.mei}
              aria-invalid={messageFor(problems, "mei") !== null}
              aria-describedby="mei-message"
              onChange={(event) => {
                update({ mei: event.target.value });
              }}
              onBlur={checkName}
              className="h-11"
            />
            <FieldMessage
              id="mei-message"
              message={messageFor(problems, "mei")}
            />
          </div>
        </div>

        {unknownChars.length > 0 && (
          <StrokeCard
            chars={unknownChars}
            strokes={values.strokes}
            message={messageFor(problems, "strokes")}
            onStrokesChange={(char, value) => {
              update({ strokes: { ...values.strokes, [char]: value } });
            }}
          />
        )}

        <div className="flex flex-col gap-2">
          <BirthdateSelect
            year={values.year}
            month={values.month}
            day={values.day}
            today={today}
            invalid={messageFor(problems, "birthdate") !== null}
            describedBy="birthdate-message"
            onBirthdateChange={(part, value) => {
              update({ [part]: value });
            }}
          />
          <FieldMessage
            id="birthdate-message"
            message={messageFor(problems, "birthdate")}
          />
        </div>

        <input type="hidden" name="birthdate" value={birthdateValue(values)} />
        <input
          type="hidden"
          name="strokes"
          value={strokes}
          disabled={strokes === ""}
        />
        <Button type="submit" size="lg">
          占う
        </Button>
      </form>
    </div>
  );
};
