import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { FieldMessage } from "./field-message.tsx";

interface NameInputProps {
  readonly name: "sei" | "mei";
  readonly label: string;
  readonly placeholder: string;
  readonly autoComplete: string;
  readonly value: string;
  readonly message: string | null;
  readonly onNameChange: (value: string) => void;
  readonly onNameBlur: () => void;
}

/**
 * One of the two name fields. Its message line keeps its height whether it
 * holds a message or not, so the two fields side by side stay level.
 */
export const NameInput = ({
  name,
  label,
  placeholder,
  autoComplete,
  value,
  message,
  onNameChange,
  onNameBlur,
}: NameInputProps) => (
  <div className="flex flex-col gap-2">
    <Label htmlFor={name}>{label}</Label>
    <Input
      id={name}
      name={name}
      placeholder={placeholder}
      autoComplete={autoComplete}
      value={value}
      aria-invalid={message !== null}
      aria-describedby={`${name}-message`}
      onChange={(event) => {
        onNameChange(event.target.value);
      }}
      onBlur={onNameBlur}
    />
    <FieldMessage id={`${name}-message`} message={message} />
  </div>
);
