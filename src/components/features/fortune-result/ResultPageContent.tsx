import Link from "next/link";
import type { FortuneReport } from "@/lib/fortune/runAll";
import { ReadingHero } from "./ReadingHero";
import { ReadingSections } from "./ReadingSections";

type ResultPageContentProps = {
	report: FortuneReport;
};

/**
 * 占い結果ページのメインコンテンツ（Server Component）
 * 鑑定結果を表示する（計算はすべてサーバー側）
 */
export const ResultPageContent = ({ report }: ResultPageContentProps) => {
	return (
		<div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6 md:py-10">
			<div className="mx-auto max-w-3xl space-y-4">
				<ReadingHero
					sei={report.sei}
					mei={report.mei}
					birthdate={report.birthdate}
					reading={report.reading}
				/>
				<ReadingSections reading={report.reading} />
			</div>

			<div className="flex justify-center">
				<Link
					href="/"
					className="inline-flex h-12 items-center rounded-xl bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 px-8 font-semibold text-white shadow-lg shadow-purple-500/30 ring-1 ring-purple-400/50 transition-all hover:shadow-xl active:scale-[0.97]"
				>
					別の人を占う
				</Link>
			</div>

			{/* データのライセンス表記（KANJIDIC2 は CC BY-SA 4.0 で表示が必要） */}
			<footer className="mx-auto max-w-3xl text-center text-slate-500 text-xs leading-relaxed">
				漢字の画数データ: KANJIDIC2（© EDRDG, CC BY-SA 4.0）／ 天文計算:
				astronomy-engine（MIT License）
			</footer>
		</div>
	);
};
