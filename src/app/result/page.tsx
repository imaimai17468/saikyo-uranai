import type { Metadata } from "next";
import { ResultPageContent } from "@/components/features/fortune-result/ResultPageContent";
import { ResultPageError } from "@/components/features/fortune-result/ResultPageError";
import { parseIsoDate, toJstDate } from "@/lib/fortune/core/date";
import { parseStrokeOverrides } from "@/lib/fortune/methods/seimei/strokes";
import { runAllFortunes } from "@/lib/fortune/runAll";

type ResultPageProps = {
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export const metadata: Metadata = {
	title: "鑑定結果 | いまいまい最強占い",
};

const first = (v: string | string[] | undefined): string | undefined =>
	Array.isArray(v) ? v[0] : v;

const MIN_DATE = { year: 1900, month: 1, day: 1 };

/**
 * 占い結果ページ（Server Component）
 * URL パラメータ（姓・名・生年月日・任意のふりがな・手入力画数）から全占術を計算して表示する
 */
export default async function ResultPage({ searchParams }: ResultPageProps) {
	const params = await searchParams;
	const sei = first(params.sei)?.trim();
	const mei = first(params.mei)?.trim();
	const birthdate = parseIsoDate(first(params.birthdate) ?? "");

	if (!sei || !mei || !birthdate) {
		return <ResultPageError error="姓・名・生年月日を入力してください" />;
	}
	if (sei.length > 10 || mei.length > 10) {
		return (
			<ResultPageError error="姓・名はそれぞれ10文字以内で入力してください" />
		);
	}

	const today = toJstDate(new Date());
	const tooOld = birthdate.year < MIN_DATE.year;
	const future =
		birthdate.year * 10000 + birthdate.month * 100 + birthdate.day >
		today.year * 10000 + today.month * 100 + today.day;
	if (tooOld || future) {
		return (
			<ResultPageError error="1900年1月1日から今日までの生年月日を入力してください" />
		);
	}

	const report = runAllFortunes({
		sei,
		mei,
		birthdate,
		seiKana: first(params.seiKana),
		meiKana: first(params.meiKana),
		strokeOverrides: parseStrokeOverrides(first(params.strokes)),
		today,
	});

	return <ResultPageContent report={report} />;
}
