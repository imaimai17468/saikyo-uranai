import Link from "next/link";
import type { FortuneReport } from "@/lib/fortune/runAll";
import { MethodCard } from "./MethodCard";
import { ReadingHero } from "./ReadingHero";
import { ReadingSections } from "./ReadingSections";

type ResultPageContentProps = {
	report: FortuneReport;
};

/**
 * 占い結果ページのメインコンテンツ（Server Component）
 * 9 つの占いを統合した鑑定を主役に表示し、占いごとの内訳は折りたたみで下に置く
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

				<details className="group rounded-2xl bg-slate-950/30 ring-1 ring-white/5">
					<summary className="cursor-pointer select-none px-5 py-4 text-slate-400 text-sm">
						占いごとの内訳を見る
						<span className="ml-2 text-slate-500 text-xs">
							この鑑定の根拠になった9つの占いの結果
						</span>
					</summary>
					<div className="grid gap-3 px-3 pb-3 md:grid-cols-2">
						{report.methods.map((m) => (
							<MethodCard key={m.id} method={m} />
						))}
					</div>
				</details>
			</div>

			<div className="flex justify-center">
				<Link
					href="/"
					className="inline-flex h-12 items-center rounded-xl bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 px-8 font-semibold text-white shadow-lg shadow-purple-500/30 ring-1 ring-purple-400/50 transition-all hover:shadow-xl active:scale-[0.97]"
				>
					別の人を占う
				</Link>
			</div>

			<footer className="mx-auto max-w-3xl space-y-2 rounded-2xl bg-slate-950/40 p-5 text-slate-400 text-xs leading-relaxed ring-1 ring-white/5">
				<p className="font-semibold text-slate-300">
					計算について・データの出典
				</p>
				<p>
					太陽・月の位置、節気、朔（新月）は astronomy-engine（MIT
					License）で計算しています。旧暦は天保暦方式、日付は日本時間です。
				</p>
				<p>漢字の画数は KANJIDIC2（© EDRDG, CC BY-SA 4.0）を使っています。</p>
				<p>
					「誕生日カラー」はこのアプリのオリジナルです。占いは楽しむためのもので、結果は参考としてお楽しみください。
				</p>
			</footer>
		</div>
	);
};
