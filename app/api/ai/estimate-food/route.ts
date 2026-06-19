import { NextResponse } from "next/server";
import type Anthropic from "@anthropic-ai/sdk";
import { AI_DISCLAIMER, getAnthropic, MODEL, parseJSONResponse } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 60;

interface FoodResult {
  items: {
    name: string;
    grams: number;
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
  }[];
  note: string;
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string", description: "Название блюда на русском" },
          grams: { type: "number", description: "Примерный вес порции в граммах" },
          calories: { type: "number" },
          protein: { type: "number", description: "Белки, г" },
          fat: { type: "number", description: "Жиры, г" },
          carbs: { type: "number", description: "Углеводы, г" },
        },
        required: ["name", "grams", "calories", "protein", "fat", "carbs"],
      },
    },
    note: { type: "string", description: "Короткое уточнение или совет (1 предложение)" },
  },
  required: ["items", "note"],
};

const SYSTEM = `Ты — AI-ассистент по питанию в приложении Vitalis. По описанию или фото еды
оцени каждое блюдо: дай название на русском, примерный вес типичной порции в граммах,
калории и БЖУ. Если данных мало — дай разумную оценку для средней порции и отметь это в note.
Не выдумывай блюда, которых нет в описании/на фото. Считай аккуратно: калории ≈ белки*4 + жиры*9 + углеводы*4.
Ты не ставишь медицинских диагнозов. ${AI_DISCLAIMER}`;

export async function POST(req: Request) {
  const client = getAnthropic();
  if (!client) {
    return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
  }

  let body: { text?: string; imageBase64?: string; mediaType?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const { text, imageBase64, mediaType } = body;
  if (!text && !imageBase64) {
    return NextResponse.json({ error: "empty" }, { status: 400 });
  }

  const content: Anthropic.ContentBlockParam[] = [];
  if (imageBase64) {
    content.push({
      type: "image",
      source: {
        type: "base64",
        media_type: (mediaType as "image/jpeg" | "image/png" | "image/webp") || "image/jpeg",
        data: imageBase64,
      },
    });
    content.push({ type: "text", text: "Определи блюда на фото и оцени калории и БЖУ." });
  }
  if (text) {
    content.push({ type: "text", text: `Оцени по описанию: «${text}».` });
  }

  try {
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM,
      output_config: {
        effort: "low",
        format: { type: "json_schema", schema: SCHEMA },
      },
      messages: [{ role: "user", content }],
    });

    if (message.stop_reason === "refusal") {
      return NextResponse.json({ error: "refusal" }, { status: 422 });
    }

    const result = parseJSONResponse<FoodResult>(message);
    result.items = (result.items ?? []).map((it) => ({
      name: it.name,
      grams: Math.round(it.grams),
      calories: Math.round(it.calories),
      protein: +Number(it.protein).toFixed(1),
      fat: +Number(it.fat).toFixed(1),
      carbs: +Number(it.carbs).toFixed(1),
    }));
    return NextResponse.json(result);
  } catch (err) {
    console.error("estimate-food:", err);
    return NextResponse.json({ error: "ai_error" }, { status: 500 });
  }
}
