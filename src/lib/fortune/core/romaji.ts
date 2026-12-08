/**
 * かな → ローマ字（パスポート式ヘボン）
 *
 * 外務省のパスポート表記ルールに沿う:
 * - 長音は表記しない（おう・おお → O、うう → U、ー は無視）
 * - ん は B・M・P の前で M、それ以外は N
 * - っ は次の子音を重ねる（ち の前は T: っち → TCH）
 * 入力がすでにローマ字（英字）ならそのまま大文字にする。
 */

const BASE: Record<string, string> = {
	あ: "a",
	い: "i",
	う: "u",
	え: "e",
	お: "o",
	か: "ka",
	き: "ki",
	く: "ku",
	け: "ke",
	こ: "ko",
	さ: "sa",
	し: "shi",
	す: "su",
	せ: "se",
	そ: "so",
	た: "ta",
	ち: "chi",
	つ: "tsu",
	て: "te",
	と: "to",
	な: "na",
	に: "ni",
	ぬ: "nu",
	ね: "ne",
	の: "no",
	は: "ha",
	ひ: "hi",
	ふ: "fu",
	へ: "he",
	ほ: "ho",
	ま: "ma",
	み: "mi",
	む: "mu",
	め: "me",
	も: "mo",
	や: "ya",
	ゆ: "yu",
	よ: "yo",
	ら: "ra",
	り: "ri",
	る: "ru",
	れ: "re",
	ろ: "ro",
	わ: "wa",
	ゐ: "i",
	ゑ: "e",
	を: "o",
	が: "ga",
	ぎ: "gi",
	ぐ: "gu",
	げ: "ge",
	ご: "go",
	ざ: "za",
	じ: "ji",
	ず: "zu",
	ぜ: "ze",
	ぞ: "zo",
	だ: "da",
	ぢ: "ji",
	づ: "zu",
	で: "de",
	ど: "do",
	ば: "ba",
	び: "bi",
	ぶ: "bu",
	べ: "be",
	ぼ: "bo",
	ぱ: "pa",
	ぴ: "pi",
	ぷ: "pu",
	ぺ: "pe",
	ぽ: "po",
	ゔ: "vu",
	ぁ: "a",
	ぃ: "i",
	ぅ: "u",
	ぇ: "e",
	ぉ: "o",
};

/** 拗音（き＋ゃ など） */
const YOON: Record<string, string> = {
	ゃ: "a",
	ゅ: "u",
	ょ: "o",
};

const YOON_HEAD: Record<string, string> = {
	き: "ky",
	ぎ: "gy",
	し: "sh",
	じ: "j",
	ち: "ch",
	ぢ: "j",
	に: "ny",
	ひ: "hy",
	び: "by",
	ぴ: "py",
	み: "my",
	り: "ry",
};

/** カタカナをひらがなにする */
export const toHiragana = (text: string): string =>
	text.replace(/[ァ-ヶ]/g, (ch) =>
		String.fromCharCode(ch.charCodeAt(0) - 0x60),
	);

const isKana = (text: string): boolean => /^[ぁ-ゖァ-ヺー]+$/.test(text);

/** 1 語（姓 or 名）をローマ字にする */
export const kanaToRomaji = (input: string): string | null => {
	const text = input.replace(/\s/g, "");
	if (text === "") return null;
	if (/^[A-Za-z]+$/.test(text)) return text.toUpperCase();
	if (!isKana(text)) return null;

	const chars = [...toHiragana(text)];
	const syllables: string[] = [];
	for (let i = 0; i < chars.length; i++) {
		const ch = chars[i];
		const next = chars[i + 1];
		if (ch === "ー") continue;
		if (next && YOON[next] && YOON_HEAD[ch]) {
			syllables.push(YOON_HEAD[ch] + YOON[next]);
			i++;
			continue;
		}
		if (ch === "っ" || ch === "ん" || YOON[ch]) {
			syllables.push(ch === "っ" || ch === "ん" ? ch : (YOON[ch] ?? ""));
			continue;
		}
		const r = BASE[ch];
		if (r === undefined) return null;
		syllables.push(r);
	}

	// っ・ん を前後の音に合わせて解決する
	let out = "";
	for (let i = 0; i < syllables.length; i++) {
		const s = syllables[i];
		const following = syllables[i + 1] ?? "";
		if (s === "っ") {
			if (following.startsWith("ch")) out += "t";
			else if (following) out += following[0];
			continue;
		}
		if (s === "ん") {
			out += /^[bmp]/.test(following) ? "m" : "n";
			continue;
		}
		out += s;
	}

	// 長音を省く（パスポート式）: ou / oo → o, uu → u
	out = out.replace(/o[ou]/g, "o").replace(/uu/g, "u");
	return out.toUpperCase();
};
