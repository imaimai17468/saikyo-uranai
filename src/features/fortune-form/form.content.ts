import type { NameProblem } from "@/domain/fortune/input.ts";

/** What the form says under a name field, the label above naming the field. */
export const NAME_MESSAGES = {
  missing: "入力してください",
  tooLong: "10字以内にしてください",
  unsupportedChars: "漢字・ひらがな・カタカナで入力してください",
} satisfies Record<NameProblem, string>;

/** What the form says under the birthdate. */
export const BIRTHDATE_MESSAGES = {
  missing: "生年月日を選んでください",
  outOfRange: "1900年1月1日から今日までの生年月日を選んでください",
};

/** What the stroke card says, before the characters still missing a count. */
export const STROKES_MESSAGE = "の画数を入力してください";

/** What the form says under its button about where the name and birthdate go. */
export const PRIVACY_NOTE =
  "入力した姓名と生年月日は、結果ページのアドレスに載せて送ります。鑑定に使うだけでデータベースには保存せず、共有用のリンクにも含めません。";
