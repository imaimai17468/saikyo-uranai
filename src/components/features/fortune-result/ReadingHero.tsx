import type { SimpleDate } from "@/lib/fortune/core/date";
import type { Reading } from "@/lib/fortune/reading";

type ReadingHeroProps = {
	sei: string;
	mei: string;
	birthdate: SimpleDate;
	reading: Reading;
};

const formatDate = ({ year, month, day }: SimpleDate) =>
	`${year}年${month}月${day}日生まれ`;

/**
 * 統合鑑定の冒頭カード（スクリーンショット共有を想定）
 * 名前・生年月日・誕生日カラー・見出し・「あなたの本質」・キーワードを見せる
 */
export const ReadingHero = ({
	sei,
	mei,
	birthdate,
	reading,
}: ReadingHeroProps) => {
	return (
		<section
			aria-label="あなたの本質"
			className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-900/70 via-slate-900/80 to-indigo-950/80 p-6 shadow-2xl shadow-purple-500/20 ring-1 ring-white/15 md:p-10"
		>
			<div
				className="-top-24 -right-24 pointer-events-none absolute size-64 rounded-full opacity-40 blur-3xl"
				style={{ backgroundColor: reading.birthColor.hex }}
			/>

			<div className="relative space-y-1 text-center">
				<p className="text-purple-300/80 text-xs tracking-[0.3em]">
					いまいまい占い
				</p>
				<h1 className="font-bold text-3xl text-purple-50 md:text-4xl">
					{sei} {mei} さん
				</h1>
				<p className="text-purple-200/70 text-sm">{formatDate(birthdate)}</p>
			</div>

			<div className="relative mx-auto mt-6 flex max-w-sm items-center gap-4 rounded-2xl bg-slate-950/40 p-4 ring-1 ring-white/10">
				<span
					aria-hidden="true"
					className="size-14 shrink-0 rounded-full shadow-lg ring-2 ring-white/40"
					style={{ backgroundColor: reading.birthColor.hex }}
				/>
				<div className="min-w-0">
					<p className="text-pink-200/90 text-xs">あなたの誕生日カラー</p>
					<p className="font-bold text-lg text-purple-50">
						{reading.birthColor.name}
					</p>
					<p className="text-slate-300 text-xs leading-relaxed">
						{reading.birthColor.message}
					</p>
				</div>
			</div>

			<div className="relative mt-8 space-y-4">
				<p className="text-center text-pink-200/90 text-sm">
					{reading.catchphrase}
				</p>
				<h2 className="text-center font-bold text-2xl text-purple-50 leading-snug md:text-3xl">
					{reading.title}
				</h2>
				<ul className="flex flex-wrap justify-center gap-2">
					{reading.keywords.map((k) => (
						<li
							key={k}
							className="rounded-full bg-white/10 px-3 py-1 text-purple-100 text-xs ring-1 ring-white/15"
						>
							#{k}
						</li>
					))}
				</ul>
				<div className="rounded-2xl bg-slate-950/40 p-5 ring-1 ring-white/10">
					<p className="text-pink-200/90 text-xs">あなたの本質</p>
					<p className="mt-2 text-slate-100 text-sm leading-loose md:text-base">
						{reading.essence}
					</p>
				</div>
			</div>
		</section>
	);
};
