import type { Reading } from "@/lib/fortune/reading";

type ReadingSectionsProps = {
	reading: Reading;
};

/**
 * 統合鑑定の各項目（強み・気をつけたいこと・仕事・恋愛・お金・運気の流れ・ラッキー）
 */
export const ReadingSections = ({ reading }: ReadingSectionsProps) => {
	const { lucky } = reading;
	return (
		<div className="space-y-4">
			{reading.sections.map((s) => (
				<section
					key={s.key}
					aria-label={s.title}
					className="rounded-2xl bg-slate-900/50 p-5 shadow-xl ring-1 ring-white/10 backdrop-blur-xl md:p-6"
				>
					<h3 className="flex items-center gap-2 font-bold text-lg text-purple-50">
						<span aria-hidden="true">{s.emoji}</span>
						{s.title}
					</h3>
					<p className="mt-3 text-slate-200 text-sm leading-loose md:text-base">
						{s.body}
					</p>
					{s.points && (
						<ul className="mt-3 space-y-1.5">
							{s.points.map((p) => (
								<li
									key={p}
									className="flex gap-2 text-purple-100 text-sm leading-relaxed"
								>
									<span aria-hidden="true" className="text-pink-300">
										✦
									</span>
									{p}
								</li>
							))}
						</ul>
					)}
				</section>
			))}

			<section
				aria-label="ラッキー"
				className="rounded-2xl bg-slate-900/50 p-5 shadow-xl ring-1 ring-white/10 backdrop-blur-xl md:p-6"
			>
				<h3 className="flex items-center gap-2 font-bold text-lg text-purple-50">
					<span aria-hidden="true">🍀</span>
					ラッキー
				</h3>
				<dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
					<LuckyItem
						label="ラッキーカラー"
						value={lucky.colorName}
						hex={lucky.colorHex}
					/>
					<LuckyItem
						label="差し色"
						value={lucky.subColorName}
						hex={lucky.subColorHex}
					/>
					<LuckyItem label="ラッキーナンバー" value={String(lucky.number)} />
					<LuckyItem label="ラッキーアイテム" value={lucky.item} />
				</dl>
			</section>
		</div>
	);
};

const LuckyItem = ({
	label,
	value,
	hex,
}: {
	label: string;
	value: string;
	hex?: string;
}) => (
	<div className="rounded-xl bg-slate-950/40 px-4 py-3 ring-1 ring-white/5">
		<dt className="text-purple-300/80 text-xs">{label}</dt>
		<dd className="mt-1 flex items-center gap-2 font-semibold text-purple-50 text-sm">
			{hex && (
				<span
					aria-hidden="true"
					className="size-4 shrink-0 rounded-full ring-1 ring-white/30"
					style={{ backgroundColor: hex }}
				/>
			)}
			{value}
		</dd>
	</div>
);
