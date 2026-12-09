import type { ReactNode } from "react";
import { useId, useState } from "react";
import { ImageActions } from "./image-actions.tsx";
import { MarkdownActions } from "./markdown-actions.tsx";
import { renderCardImage } from "./reading-card.ts";
import {
  EXPORT_DIALOG_TEXTS,
  EXPORT_STATUS_MESSAGES,
} from "./reading-export.content.ts";
import type { IdentityMode, ReadingExport } from "./reading-export.ts";
import { exportFileName, readingMarkdown } from "./reading-export.ts";

type ExportFormat = "markdown" | "image";

type ExportStatus = keyof typeof EXPORT_STATUS_MESSAGES;

// The checkbox reads "mask", so a tick masks the name and the birthdate.
const IDENTITY_BY_CHECKED = {
  false: "include",
  true: "mask",
} satisfies Record<`${boolean}`, IdentityMode>;

const FORMATS = [
  {
    description: EXPORT_DIALOG_TEXTS.markdownDescription,
    label: EXPORT_DIALOG_TEXTS.markdownLabel,
    value: "markdown",
  },
  {
    description: EXPORT_DIALOG_TEXTS.imageDescription,
    label: EXPORT_DIALOG_TEXTS.imageLabel,
    value: "image",
  },
] satisfies readonly {
  readonly description: string;
  readonly label: string;
  readonly value: ExportFormat;
}[];

/**
 * Hands the file at `url` to the browser as a download named `name`. A data
 * URL carries the file itself, so there is no object URL left to release.
 */
const downloadUrl = (url: string, name: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
};

/**
 * The choices inside the open dialog. It mounts each time the dialog opens,
 * so every opening starts masked whatever the last one chose.
 */
export const ExportForm = ({ doc }: { readonly doc: ReadingExport }) => {
  const formatName = useId();
  const identityId = useId();
  const identityHintId = useId();
  const [format, setFormat] = useState<ExportFormat>("markdown");
  const [identity, setIdentity] = useState<IdentityMode>("mask");
  const [status, setStatus] = useState<ExportStatus>("idle");
  const markdown = readingMarkdown(doc, identity);

  const copyMarkdown = () => {
    navigator.clipboard
      .writeText(markdown)
      .then(() => {
        setStatus("copied");
      })
      .catch(() => {
        setStatus("copyFailed");
      });
  };

  const saveMarkdown = () => {
    downloadUrl(
      `data:text/markdown;charset=utf-8,${encodeURIComponent(markdown)}`,
      exportFileName(doc.readOn, "md")
    );
    setStatus("saved");
  };

  const saveImage = () => {
    renderCardImage(
      document.createElement("canvas"),
      { doc, identity },
      {
        drawn: (url) => {
          downloadUrl(url, exportFileName(doc.readOn, "png"));
          setStatus("saved");
        },
        unavailable: () => {
          setStatus("imageFailed");
        },
      }
    );
  };

  const actionsByFormat = {
    image: <ImageActions identity={identity} onSave={saveImage} />,
    markdown: (
      <MarkdownActions
        markdown={markdown}
        onCopy={copyMarkdown}
        onSave={saveMarkdown}
      />
    ),
  } satisfies Record<ExportFormat, ReactNode>;

  return (
    <>
      <fieldset className="flex flex-col gap-2">
        <legend className="pb-2 text-sm font-medium">
          {EXPORT_DIALOG_TEXTS.formatLegend}
        </legend>
        {FORMATS.map((option) => (
          <div
            key={option.value}
            className="flex items-baseline gap-3 rounded-sm border border-border px-4 py-3 has-checked:border-foreground"
          >
            <input
              id={`${formatName}-${option.value}`}
              type="radio"
              name={formatName}
              value={option.value}
              checked={format === option.value}
              aria-describedby={`${formatName}-${option.value}-description`}
              onChange={() => {
                setFormat(option.value);
                setStatus("idle");
              }}
              className="accent-primary"
            />
            <div className="flex flex-col gap-1">
              <label
                htmlFor={`${formatName}-${option.value}`}
                className="cursor-pointer font-display"
              >
                {option.label}
              </label>
              <p
                id={`${formatName}-${option.value}-description`}
                className="text-sm leading-relaxed text-muted-foreground"
              >
                {option.description}
              </p>
            </div>
          </div>
        ))}
      </fieldset>

      <div className="flex items-start gap-3">
        <div className="flex h-5 items-center">
          <input
            id={identityId}
            type="checkbox"
            checked={identity === "mask"}
            aria-describedby={identityHintId}
            onChange={(event) => {
              setIdentity(IDENTITY_BY_CHECKED[`${event.target.checked}`]);
              setStatus("idle");
            }}
            className="size-4 accent-primary"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={identityId} className="text-sm font-medium">
            {EXPORT_DIALOG_TEXTS.identityLabel}
          </label>
          <p
            id={identityHintId}
            className="text-sm leading-relaxed text-muted-foreground"
          >
            {EXPORT_DIALOG_TEXTS.identityHint}
          </p>
        </div>
      </div>

      {actionsByFormat[format]}

      <output className="min-h-5 text-sm text-muted-foreground">
        {EXPORT_STATUS_MESSAGES[status]}
      </output>
    </>
  );
};
