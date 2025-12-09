import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextResponse } from "next/server";
import { fortuneRequestSchema } from "@/entities/fortune/fortuneSchema";

// 型定義はentitiesから再エクスポート
export type {
	FortuneResponse,
	FortuneResult,
} from "@/entities/fortune/fortuneTypes";

export async function POST(req: Request) {
	try {
		// リクエストボディの解析とバリデーション
		const body = await req.json();
		const validationResult = fortuneRequestSchema.safeParse(body);

		if (!validationResult.success) {
			return NextResponse.json(
				{ error: "Invalid request body", details: validationResult.error },
				{ status: 400 },
			);
		}

		const { name, birthdate } = validationResult.data;

		// Gemini APIキーの確認
		if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
			console.error("GOOGLE_GENERATIVE_AI_API_KEY is not set");
			return NextResponse.json(
				{ error: "API key not configured" },
				{ status: 500 },
			);
		}

		// Geminiに占い結果を生成させる
		const prompt = `
あなたは世界中のあらゆる占術に精通した占い師です。
以下の情報を基に、10種類の占いで詳細な鑑定結果を提供してください。

【対象者情報】
- 名前: ${name}
- 生年月日: ${birthdate}

以下のJSONフォーマットで各占いの結果を生成してください。
各占いの内容は200〜300文字程度で、具体的で前向きなアドバイスを含めてください。

{
  "westernAstrology": {
    "title": "西洋占星術",
    "content": "星座、惑星の配置から性格や運勢を分析した結果..."
  },
  "numerology": {
    "title": "数秘術",
    "content": "生年月日から導かれる数字の意味と運勢..."
  },
  "fourPillars": {
    "title": "四柱推命",
    "content": "年・月・日・時の四柱から導かれる運命と傾向..."
  },
  "nineStars": {
    "title": "九星気学",
    "content": "九星と干支から見る運勢と方位の吉凶..."
  },
  "moonStation": {
    "title": "宿曜占星術",
    "content": "生まれた日の月の位置から導かれる性格と運勢..."
  },
  "sixStars": {
    "title": "六星占術",
    "content": "運命星と霊合星から見る運命の流れ..."
  },
  "zeroScience": {
    "title": "0学占い",
    "content": "支配星から導かれる運命の波とバイオリズム..."
  },
  "calendar": {
    "title": "暦占い",
    "content": "六曜・干支・九星などの暦から見る運勢..."
  },
  "nameReading": {
    "title": "姓名判断",
    "content": "名前の画数や音韻から見る運勢と性格..."
  },
  "soundSpirit": {
    "title": "音霊占い",
    "content": "名前の音の響きが持つエネルギーと運勢..."
  }
}

必ずJSON形式で返してください。各contentは具体的で、ポジティブで実用的なアドバイスを含めてください。
`;

		const { text } = await generateText({
			model: google("gemini-1.5-flash-latest"),
			prompt: prompt,
		});

		// JSONのパース（Markdownのコードブロックを削除）
		let jsonText = text.trim();
		if (jsonText.startsWith("```json")) {
			jsonText = jsonText.slice(7);
		}
		if (jsonText.startsWith("```")) {
			jsonText = jsonText.slice(3);
		}
		if (jsonText.endsWith("```")) {
			jsonText = jsonText.slice(0, -3);
		}
		jsonText = jsonText.trim();

		const results = JSON.parse(jsonText);

		return NextResponse.json({ results });
	} catch (error) {
		console.error("Fortune API error:", error);
		return NextResponse.json(
			{
				error: "Failed to generate fortune",
				details: error instanceof Error ? error.message : "Unknown error",
			},
			{ status: 500 },
		);
	}
}
