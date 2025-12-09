"use client";

import { useEffect } from "react";
import { ResultPageError } from "@/components/features/fortune-result/ResultPageError";

type ErrorProps = {
	error: Error & { digest?: string };
	reset: () => void;
};

/**
 * 占い結果ページのエラーハンドリング（Client Component）
 * Next.jsのError Boundary機能を使用してエラーをキャッチ
 */
export default function ResultError({ error, reset }: ErrorProps) {
	useEffect(() => {
		// エラーをコンソールに出力（デバッグ用）
		console.error("Result page error:", error);
	}, [error]);

	return <ResultPageError error={error.message} />;
}
