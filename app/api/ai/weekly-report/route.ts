import { NextResponse } from "next/server";
import { AI_DISCLAIMER, getAnthropic, MODEL, parseJSONResponse } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 120;

interface Insight {
  headline: string;
  tone: "good" | "warn" | "neutral";
  bullets: { icon: string; text: string; kind: "good" | "warn" | "tip" }[];
  recommendations: string[];
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    headline: { type: "string", description: "Главный вывод за неделю, 1 предложение" },
    tone: { type: "string", enum: ["good", "warn", "neutral"] },
    bullets: {
      type: "array",
      description: "3-5 наблюдений по данным",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          icon: { type: "string", description: "Один эмодзи" },
          text: { type: "string" },
          kind: { type: "string", enum: ["good", "warn", "tip"] },
        },
        required: ["icon", "text", "kind"],
      },
    },
    recommendations: {
      type: "array",
      description: "2-4 конкретных совета на следующую неделю",
      items: { type: "string" },
    },
  },
  required: ["headline", "tone", "bullets", "recommendations"],
};

const SYSTEM = `Ты — персональный AI health & fitness тренер в приложении Vitalis.
Проанализируй данные пользователя за неделю и дай понятный, дружелюбный вывод на русском «ты».
Объясни, почему меняется вес, хватает ли белка, есть ли дефицит/профицит калорий, достаточно ли тренировок,
что повторяется и что улучшить. Будь конкретным и опирайся ТОЛЬКО на присланные цифры — не выдумывай данные.
Тон: поддерживающий, без морализаторства. Не ставь медицинских диагнозов. ${AI_DISCLAIMER}`;

export async function POST(req: Request) {
  const client = getAnthropic();
  if (!client) {
    return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
  }

  let summary: unknown;
  try {
    summary = (await req.json()).summary;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  if (!summary) return NextResponse.json({ error: "empty" }, { status: 400 });

  try {
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: SYSTEM,
      thinking: { type: "adaptive" },
      output_config: {
        effort: "medium",
        format: { type: "json_schema", schema: SCHEMA },
      },
      messages: [
        {
          role: "user",
          content: `Вот мои данные за неделю в JSON. Дай разбор.\n\n${JSON.stringify(summary, null, 2)}`,
        },
      ],
    });

    if (message.stop_reason === "refusal") {
      return NextResponse.json({ error: "refusal" }, { status: 422 });
    }

    const insight = parseJSONResponse<Insight>(message);
    return NextResponse.json(insight);
  } catch (err) {
    console.error("weekly-report:", err);
    return NextResponse.json({ error: "ai_error" }, { status: 500 });
  }
}
