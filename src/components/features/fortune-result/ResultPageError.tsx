"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type ResultPageErrorProps = {
	error: string;
};

/**
 * エラー表示コンポーネント
 * 占い結果の取得に失敗した場合に表示する
 */
export const ResultPageError = ({ error }: ResultPageErrorProps) => {
	const router = useRouter();

	return (
		<div className="relative flex min-h-[60vh] items-center justify-center">
			{/* グローエフェクト背景 */}
			<div className="absolute inset-0 flex items-center justify-center">
				<div className="h-64 w-64 animate-pulse rounded-full bg-purple-500/20 blur-3xl" />
			</div>

			{/* メインコンテンツ */}
			<div className="fade-in zoom-in-95 relative animate-in duration-500">
				<div className="mx-auto max-w-md space-y-6 rounded-2xl bg-slate-900/40 px-8 py-10 text-center shadow-2xl shadow-purple-500/10 ring-1 ring-white/10 backdrop-blur-xl">
					{/* アイコン */}
					<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-500/10 shadow-lg shadow-purple-500/30 ring-1 ring-purple-400/30">
						<span className="text-3xl">🔮</span>
					</div>

					{/* エラーメッセージ */}
					<p className="text-lg text-purple-200/90 leading-relaxed">{error}</p>

					{/* ボタン */}
					<Button
						onClick={() => router.push("/")}
						className="h-11 w-full bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 font-semibold text-white shadow-lg shadow-purple-500/30 ring-1 ring-purple-400/50 transition-all duration-300 hover:from-purple-500 hover:via-purple-400 hover:to-pink-400 hover:shadow-purple-400/40 hover:shadow-xl active:scale-[0.97]"
					>
						トップページに戻る
					</Button>
				</div>
			</div>
		</div>
	);
};
