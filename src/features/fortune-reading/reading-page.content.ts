/** Why the result page shows no reading, as the page tells it. */
export const REFUSALS = {
  missing: "姓・名・生年月日を入力してください",
  outOfRange: "1900年1月1日から今日までの生年月日を入力してください",
  tooLong: "姓・名はそれぞれ10文字以内で入力してください",
  unreadable: "この生年月日では鑑定できませんでした。別の日付でお試しください",
  unsupportedChars: "姓・名は漢字・ひらがな・カタカナで入力してください",
};

/** What the page's footer says about how far a reading can be relied on. */
export const DISCLAIMER =
  "鑑定は楽しみのための占いで、当たることや効果を保証するものではありません。健康やお金、進路のような大事なことは、この結果だけで決めないでください。";
