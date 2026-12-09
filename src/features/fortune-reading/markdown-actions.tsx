import { Button } from "@/shared/ui/button";
import { EXPORT_DIALOG_TEXTS } from "./reading-export.content.ts";

interface MarkdownActionsProps {
  readonly markdown: string;
  readonly onCopy: () => void;
  readonly onSave: () => void;
}

/** The Markdown to be written out, with copying it as the main action. */
export const MarkdownActions = ({
  markdown,
  onCopy,
  onSave,
}: MarkdownActionsProps) => (
  <div className="flex flex-col gap-3">
    <textarea
      readOnly
      aria-label={EXPORT_DIALOG_TEXTS.previewLabel}
      value={markdown}
      rows={8}
      className="w-full resize-y rounded-sm border border-border bg-muted px-4 py-3 font-mono text-base leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring sm:text-xs"
    />
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Button type="button" variant="link" onClick={onSave}>
        {EXPORT_DIALOG_TEXTS.saveMarkdown}
      </Button>
      <Button type="button" onClick={onCopy}>
        {EXPORT_DIALOG_TEXTS.copy}
      </Button>
    </div>
  </div>
);
