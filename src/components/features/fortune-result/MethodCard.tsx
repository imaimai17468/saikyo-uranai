import type { MethodResult } from "@/lib/fortune/types";

type MethodCardProps = {
	method: MethodResult;
};

/**
 * 占術ごとの詳細カード（Server Component）
 */
export const MethodCard = ({ method }: MethodCardProps) => {
	return (
		<article
			id={method.id}
			className="scroll-mt-6 rounded-2xl bg-slate-900/50 p-5 shadow-xl ring-1 ring-white/10 backdrop-blur-xl md:p-6"
		>
			<header className="flex items-start gap-3">
				<span
					className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-2xl ring-1 ring-purple-300/20"
					style={method.color ? { backgroundColor: method.color } : undefined}
					aria-hidden="true"
				>
					{method.color ? "" : method.emoji}
				</span>
				<div className="min-w-0">
					<p className="text-purple-300/70 text-xs">{method.name}</p>
					<h3 className="font-bold text-purple-50 text-xl leading-snug">
						{method.headline}
					</h3>
					<p className="text-pink-200/90 text-sm">{method.tagline}</p>
				</div>
			</header>

			<p className="mt-4 text-slate-200 text-sm leading-relaxed md:text-base">
				{method.description}
			</p>

			{method.details.length > 0 && (
				<dl className="mt-4 divide-y divide-white/5 rounded-xl bg-slate-950/40 px-4 ring-1 ring-white/5">
					{method.details.map((row) => (
						<div key={row.label} className="flex flex-col gap-0.5 py-2.5">
							<div className="flex items-baseline justify-between gap-3">
								<dt className="shrink-0 text-purple-300/80 text-xs">
									{row.label}
								</dt>
								<dd className="text-right font-medium text-purple-50 text-sm">
									{row.value}
								</dd>
							</div>
							{row.note && (
								<p className="text-slate-400 text-xs leading-relaxed">
									{row.note}
								</p>
							)}
						</div>
					))}
				</dl>
			)}

			{method.notes.length > 0 && (
				<ul className="mt-3 space-y-1">
					{method.notes.map((note) => (
						<li
							key={note}
							className="flex gap-1.5 text-slate-400 text-xs leading-relaxed"
						>
							<span aria-hidden="true">※</span>
							<span>{note}</span>
						</li>
					))}
				</ul>
			)}
		</article>
	);
};
