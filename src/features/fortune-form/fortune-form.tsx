import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { Button } from "@/shared/ui/button";
import { BirthdateSelect } from "./birthdate-select.tsx";
import { FieldMessage } from "./field-message.tsx";
import type { FormPageProps } from "./form-page.server.ts";
import {
  birthdateValue,
  formProblems,
  messageFor,
  shownProblems,
  strokesValue,
  nameFieldOf,
  UNCHECKED_NAMES,
  unknownCharsIn,
} from "./form-values.ts";
import type { CheckedNames, FormValues, NameField } from "./form-values.ts";
import { PRIVACY_NOTE } from "./form.content.ts";
import { NameInput } from "./name-input.tsx";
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

/** How long typing has to pause after a commit before the names are checked. */
const NAME_CHECK_DELAY_MS = 800;

/**
 * The form on the home page. It sends a plain GET to `/result`, so the result
 * opens as an ordinary page load whether or not the page has hydrated.
 */
export const FortuneForm = ({ today }: FormPageProps) => {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [submitted, setSubmitted] = useState(false);
  const [composingField, setComposingField] = useState<NameField | "none">(
    "none"
  );
  const composing = composingField !== "none";
  const [checked, setChecked] = useState<CheckedNames>(UNCHECKED_NAMES);
  const { sei, mei } = values;

  // Synchronize the checked names with the typed ones once typing pauses, and
  // never while an IME is composing, so a passing romaji letter raises neither
  // a message nor the stroke card.
  useEffect(
    () =>
      checkAfterPause(composing, NAME_CHECK_DELAY_MS, () => {
        setChecked({ mei, sei });
      }),
    [sei, mei, composing]
  );

  const unknownChars = unknownCharsIn(`${checked.sei}${checked.mei}`);
  const problems = shownProblems({
    checked,
    composing: composingField,
    submitted,
    today,
    values,
  });
  const strokes = strokesValue(values);

  const update = (patch: Partial<FormValues>) => {
    setValues((current) => ({ ...current, ...patch }));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    setChecked({ mei, sei });
    setSubmitted(true);
    if (formProblems(values, today).length > 0) {
      event.preventDefault();
    }
  };

  const checkNames = () => {
    if (!composing) {
      setChecked({ mei, sei });
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-10 pt-2 pb-16 sm:pt-8">
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-4xl leading-tight tracking-widest">
          いまいまい占い
        </h1>
        <p className="leading-loose text-muted-foreground">
          姓名と生年月日から、あなたの本質と、今年と来年の運気の流れを読み解きます。
        </p>
      </div>
      <form
        action="/result"
        method="get"
        noValidate
        onSubmit={handleSubmit}
        onCompositionStart={(event) => {
          setComposingField(nameFieldOf(event.target));
        }}
        onCompositionEnd={() => {
          setComposingField("none");
        }}
        className="flex flex-col gap-6 border-t border-border pt-8"
      >
        <div className="grid grid-cols-2 items-start gap-4">
          <NameInput
            name="sei"
            label="姓"
            placeholder="山田"
            autoComplete="family-name"
            value={sei}
            message={messageFor(problems, "sei")}
            onNameChange={(value) => {
              update({ sei: value });
            }}
            onNameBlur={checkNames}
          />
          <NameInput
            name="mei"
            label="名"
            placeholder="花子"
            autoComplete="given-name"
            value={mei}
            message={messageFor(problems, "mei")}
            onNameChange={(value) => {
              update({ mei: value });
            }}
            onNameBlur={checkNames}
          />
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
        <div className="flex flex-col gap-3">
          <Button type="submit" size="lg">
            占う
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {PRIVACY_NOTE}
          </p>
        </div>
      </form>
    </div>
  );
};
