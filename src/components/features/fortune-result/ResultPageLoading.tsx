"use client";

type ResultPageLoadingProps = {
	name?: string;
};

/**
 * ローディング表示コンポーネント
 * 占い結果の取得中に表示する
 */
export const ResultPageLoading = ({ name }: ResultPageLoadingProps) => {
	return (
		<div className="flex min-h-[60vh] items-center justify-center">
			<div className="space-y-4 text-center">
				<div className="mx-auto size-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
				<p className="text-muted-foreground">
					{name ? `${name}さんの運勢を占っています...` : "読み込み中..."}
				</p>
			</div>
		</div>
	);
};
