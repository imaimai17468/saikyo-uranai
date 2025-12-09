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
		<div className="flex min-h-[60vh] items-center justify-center">
			<div className="space-y-4 text-center">
				<p className="text-destructive text-lg">{error}</p>
				<Button onClick={() => router.push("/")}>トップページに戻る</Button>
			</div>
		</div>
	);
};
