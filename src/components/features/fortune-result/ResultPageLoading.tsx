"use client";

/**
 * ローディング表示コンポーネント
 * 占い結果の取得中に表示する（Suspense fallback用）
 */
export const ResultPageLoading = () => {
	return (
		<div className="flex min-h-[60vh] items-center justify-center">
			<div className="space-y-6 text-center">
				{/* グラデーションスピナー + グロー効果 */}
				<div className="relative">
					{/* グロー効果 */}
					<div className="absolute inset-0 animate-pulse rounded-full bg-purple-500/30 blur-xl" />

					{/* スピナー本体 */}
					<div
						className="relative mx-auto size-16 animate-spin rounded-full border-4 border-transparent bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500 shadow-lg shadow-purple-500/50"
						style={{
							WebkitMask:
								"radial-gradient(farthest-side, transparent calc(100% - 4px), white calc(100% - 4px))",
							mask: "radial-gradient(farthest-side, transparent calc(100% - 4px), white calc(100% - 4px))",
						}}
					/>
				</div>

				{/* テキスト */}
				<p className="text-lg text-purple-200">占い中...</p>
			</div>
		</div>
	);
};
