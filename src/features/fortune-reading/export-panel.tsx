import { useId } from "react";
import { ExportDialog } from "./export-dialog.tsx";
import { EXPORT_PANEL_TEXTS } from "./reading-export.content.ts";
import type { ReadingExport } from "./reading-export.ts";

/** Where the reader keeps the reading, opening the export dialog. */
export const ExportPanel = ({ doc }: { readonly doc: ReadingExport }) => {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 id={headingId} className="font-display text-xl tracking-wider">
          {EXPORT_PANEL_TEXTS.heading}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {EXPORT_PANEL_TEXTS.description}
        </p>
      </div>
      <div>
        <ExportDialog doc={doc} />
      </div>
    </section>
  );
};
