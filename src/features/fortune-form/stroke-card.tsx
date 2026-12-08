import { MAX_STROKES } from "@/domain/fortune/methods/seimei/strokes.ts";
import { Input } from "@/shared/ui/input";
import { FieldMessage } from "./field-message.tsx";

interface StrokeCardProps {
  readonly chars: readonly string[];
  readonly strokes: Readonly<Record<string, string>>;
  readonly message: string | null;
  readonly onStrokesChange: (char: string, value: string) => void;
}

/** Asks for the stroke count of each character the dictionary lacks. */
export const StrokeCard = ({
  chars,
  strokes,
  message,
  onStrokesChange,
}: StrokeCardProps) => (
  <div className="flex flex-col gap-3 rounded-lg border bg-muted p-4">
    <p className="text-sm leading-relaxed">
      画数辞書にない字があります。姓名判断のために画数を入力してください。
    </p>
    <div className="flex flex-wrap gap-4">
      {chars.map((char) => (
        <label key={char} className="flex items-center gap-2">
          <span className="text-2xl font-semibold">{char}</span>
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_STROKES}
            placeholder="画数"
            aria-label={`「${char}」の画数`}
            value={strokes[char] ?? ""}
            onChange={(event) => {
              onStrokesChange(char, event.target.value);
            }}
            className="h-11 w-24"
          />
        </label>
      ))}
    </div>
    <FieldMessage id="strokes-message" message={message} />
  </div>
);
