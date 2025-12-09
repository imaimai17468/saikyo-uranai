import { fortuneResponseSchema } from "@/entities/fortune/fortuneSchema";
import type {
	FortuneRequest,
	FortuneResponse,
} from "@/entities/fortune/fortuneTypes";

/**
 * 占い結果を取得するAPI呼び出し
 * @param request - 占いリクエスト（名前と生年月日）
 * @returns 占い結果のレスポンス
 * @throws Error - API呼び出しまたはバリデーションに失敗した場合
 */
export const fetchFortuneResult = async (
	request: FortuneRequest,
): Promise<FortuneResponse> => {
	// Server Componentでは絶対URLが必要
	const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
	const response = await fetch(`${baseUrl}/api/fortune`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(request),
	});

	if (!response.ok) {
		// エラーレスポンスの詳細を取得
		let errorMessage = "占い結果の取得に失敗しました";
		try {
			const errorData = await response.json();
			if (errorData.error) {
				errorMessage = errorData.error;
			}
			if (errorData.details) {
				console.error("API Error details:", errorData.details);
			}
		} catch {
			// JSON解析失敗時は汎用メッセージを使用
		}

		// 429エラー（クォータ超過）の場合は専用メッセージ
		if (response.status === 429) {
			throw new Error(
				"APIの利用制限に達しました。しばらく時間をおいてから再度お試しください。",
			);
		}

		throw new Error(errorMessage);
	}

	const data = await response.json();

	// AIからのレスポンスをバリデーション
	const validationResult = fortuneResponseSchema.safeParse(data);

	if (!validationResult.success) {
		console.error("Response validation error:", validationResult.error);
		throw new Error("占い結果のデータ形式が不正です。もう一度お試しください。");
	}

	return validationResult.data;
};
