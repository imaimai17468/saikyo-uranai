import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";
import { ExportForm } from "./export-form.tsx";
import { EXPORT_DIALOG_TEXTS } from "./reading-export.content.ts";
import type { ReadingExport } from "./reading-export.ts";

/**
 * The dialog that writes the reading out as Markdown or as a PNG card. Both
 * are made in the browser from what the page already shows, so nothing is
 * sent anywhere.
 */
export const ExportDialog = ({ doc }: { readonly doc: ReadingExport }) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button type="button" variant="outline">
        {EXPORT_DIALOG_TEXTS.trigger}
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{EXPORT_DIALOG_TEXTS.title}</DialogTitle>
        <DialogDescription>{EXPORT_DIALOG_TEXTS.description}</DialogDescription>
      </DialogHeader>
      <ExportForm doc={doc} />
    </DialogContent>
  </Dialog>
);
