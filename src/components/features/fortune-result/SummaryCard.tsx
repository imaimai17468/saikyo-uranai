import type { SimpleDate } from "@/lib/fortune/core/date";
import type { FortuneReport } from "@/lib/fortune/runAll";
import { THEME_INFO } from "@/lib/fortune/summary";

type SummaryCardProps = {
	report: FortuneReport;
};

const formatDate = ({ year, month, day }: SimpleDate) =>
	`${year}年${month}月${day}日生まれ`;

/**
 * 結果ページ上部の「総合」カード（スクリーンショット共有を想定）
 * 11 占術の要点をタイルで並べ、タップでその占術の詳細へ移動する
 */
export const SummaryCard = ({ report }: SummaryCardProps) => {
	const { summary } = report;
	const accent =
		report.methods.find((m) => m.id === "birthColor")?.color ?? "#a855f7";

	return (
		<section
			aria-label="総合"
			className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-900/70 via-slate-900/80 to-indigo-950/80 p-5 shadow-2xl shadow-purple-500/20 ring-1 ring-white/15 md:p-8"
		>
			<div
				className="-top-24 -right-24 pointer-events-none absolute size-64 rounded-full opacity-40 blur-3xl"
				style={{ backgroundColor: accent }}
			/>

			<div className="relative space-y-1 text-center">
				<p className="text-purple-300/80 text-xs tracking-[0.3em]">
					いまいまい最強占い
				</p>
				<h1 className="font-bold text-3xl text-purple-50 md:text-4xl">
					{report.sei} {report.mei} さん
				</h1>
				<p className="text-purple-200/70 text-sm">
					{formatDate(report.birthdate)}
				</p>
			</div>

			<div className="relative mt-6 rounded-2xl bg-slate-950/40 p-5 ring-1 ring-white/10">
				<p className="text-pink-200/90 text-xs">総合</p>
				<h2 className="mt-1 font-bold text-purple-50 text-xl leading-snug md:text-2xl">
					{summary.top.map((t) => THEME_INFO[t.theme].emoji).join("")}{" "}
					{summary.title}
				</h2>
				<p className="mt-3 text-slate-200 text-sm leading-relaxed md:text-base">
					{summary.text}
				</p>
				<p className="mt-3 rounded-xl bg-purple-500/10 px-4 py-3 text-purple-100 text-sm leading-relaxed ring-1 ring-purple-300/20">
					💡 {summary.advice}
				</p>
			</div>

			<nav aria-label="占いの一覧" className="relative mt-5">
				<ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
					{report.methods.map((m) => (
						<li key={m.id}>
							<a
								href={`#${m.id}`}
								className="flex h-full flex-col rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10 transition-colors hover:bg-white/10"
							>
								<span className="truncate text-[11px] text-purple-300/80">
									{m.emoji} {m.name}
								</span>
								<span className="mt-0.5 font-semibold text-purple-50 text-sm leading-snug">
									{m.headline}
								</span>
							</a>
						</li>
					))}
				</ul>
			</nav>
		</section>
	);
};
