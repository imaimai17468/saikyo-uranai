import { Button } from "@/shared/ui/button";
import {
  CARD_IDENTITY_NOTES,
  EXPORT_DIALOG_TEXTS,
} from "./reading-export.content.ts";
import type { IdentityMode } from "./reading-export.ts";

interface ImageActionsProps {
  readonly identity: IdentityMode;
  readonly onSave: () => void;
}

/** What the card carries about the person, and saving it. */
export const ImageActions = ({ identity, onSave }: ImageActionsProps) => (
  <div className="flex flex-col gap-3">
    <p className="rounded-sm bg-muted px-4 py-3 text-sm leading-relaxed">
      {CARD_IDENTITY_NOTES[identity]}
    </p>
    <div className="flex flex-col sm:flex-row sm:justify-end">
      <Button type="button" onClick={onSave}>
        {EXPORT_DIALOG_TEXTS.saveImage}
      </Button>
    </div>
  </div>
);
