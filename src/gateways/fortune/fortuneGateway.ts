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
	const response = await fetch("/api/fortune", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(request),
	});

	if (!response.ok) {
		throw new Error("占い結果の取得に失敗しました");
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
