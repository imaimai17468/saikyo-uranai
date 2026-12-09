/** The words the exported reading and the export dialog are written in. */
export const EXPORT_TEXTS = {
  basisNote:
    "各占術の結果です。鑑定の本文はこれらに共通する傾向から作っています。",
  heading: "いまいまい占いの鑑定結果",
  masked:
    "お名前と生年月日は載せていません。各占術の結果から生年月日を推測できる場合があります。",
};

/** What the export dialog says. */
export const EXPORT_DIALOG_TEXTS = {
  copy: "クリップボードにコピー",
  description: "書き出した内容はサーバーに送られません。",
  formatLegend: "形式",
  identityHint:
    "AIや他の人に渡すときはオンにしてください。星座や九星などの結果は残ります。",
  identityLabel: "名前と生年月日を伏せる",
  imageDescription: "本質とラッキーを1枚にまとめたカードです。",
  imageLabel: "画像（PNG）",
  markdownDescription: "全セクションと各占術の結果を見出しつきで書き出します。",
  markdownLabel: "Markdown",
  previewLabel: "書き出す内容",
  saveImage: "PNG を保存",
  saveMarkdown: ".md を保存",
  title: "鑑定結果を書き出す",
  trigger: "書き出す",
};

/** What the image card carries about the person, by whether it is masked. */
export const CARD_IDENTITY_NOTES = {
  include: "画像にはお名前と生年月日も入ります。",
  mask: "画像にお名前と生年月日は入りません。",
};

/** What the dialog reports after each action. */
export const EXPORT_STATUS_MESSAGES = {
  copied: "コピーしました。",
  copyFailed: "コピーできませんでした。上の本文を選んでコピーしてください。",
  idle: "",
  imageFailed: "このブラウザでは画像を作れませんでした。",
  saved: "ダウンロードを始めました。",
};

/** What the section that opens the export dialog says. */
export const EXPORT_PANEL_TEXTS = {
  description: "Markdownか画像に書き出して手元に保存できます。",
  heading: "この鑑定を残す",
};
