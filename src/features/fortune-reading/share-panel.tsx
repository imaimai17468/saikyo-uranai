import type { ReactNode } from "react";
import { useId, useState, useSyncExternalStore } from "react";
import { Button } from "@/shared/ui/button";
import type { ShareContent } from "./share-links.ts";
import { lineShareUrl, xPostUrl } from "./share-links.ts";

type CopyState = "idle" | "copied" | "failed";

const COPY_MESSAGES = {
  copied: "リンクをコピーしました。",
  failed: "コピーできませんでした。上のアドレスを選んでコピーしてください。",
  idle: "",
} satisfies Record<CopyState, string>;

// Whether the browser offers a share sheet never changes while the page is
// open, so there is nothing to listen to.
const ignore = () => {
  // Nothing to undo, and a closed share sheet needs no answer.
};
const subscribeToNothing = () => ignore;
const hasNativeShare = () => "share" in navigator;
const hasNoNativeShare = () => false;

const SHARE_SITES = [
  { label: "Xで投稿", urlFor: xPostUrl },
  { label: "LINEで送る", urlFor: lineShareUrl },
];

/**
 * The buttons that pass the reading on: to X, to LINE, as a copied link, and
 * to the phone's own share sheet where the browser offers one. What they send
 * is shown above them, so the reader sees before sharing that it holds no name
 * and no birthdate. `children` joins the same row of buttons, so a way of
 * keeping the reading sits beside the ways of passing it on.
 */
export const SharePanel = ({
  children,
  share,
}: {
  readonly children?: ReactNode;
  readonly share: ShareContent;
}) => {
  const headingId = useId();
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const canShareNatively = useSyncExternalStore(
    subscribeToNothing,
    hasNativeShare,
    hasNoNativeShare
  );

  const copyLink = () => {
    navigator.clipboard
      .writeText(share.url)
      .then(() => {
        setCopyState("copied");
      })
      .catch(() => {
        setCopyState("failed");
      });
  };

  const shareNatively = () => {
    navigator.share({ text: share.text, url: share.url }).catch(ignore);
  };

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h2 id={headingId} className="font-display text-xl tracking-wider">
          この鑑定を伝える・残す
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          共有されるのは、下の一文とサイトのアドレスだけです。お名前と生年月日は含まれません。
        </p>
      </div>

      <blockquote className="flex flex-col gap-1 rounded-sm border border-border bg-card px-5 py-4 text-sm leading-loose">
        <p>{share.text}</p>
        <p className="break-all text-muted-foreground">{share.url}</p>
      </blockquote>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-2">
        {SHARE_SITES.map((site) => (
          <Button key={site.label} asChild variant="outline">
            <a
              href={site.urlFor(share)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {site.label}
              <span className="sr-only">（新しいタブで開きます）</span>
            </a>
          </Button>
        ))}
        <Button type="button" variant="outline" onClick={copyLink}>
          リンクをコピー
        </Button>
        {canShareNatively && (
          <Button type="button" variant="outline" onClick={shareNatively}>
            ほかのアプリで共有
          </Button>
        )}
        {children}
      </div>

      <output className="min-h-5 text-sm text-muted-foreground">
        {COPY_MESSAGES[copyState]}
      </output>
    </section>
  );
};
