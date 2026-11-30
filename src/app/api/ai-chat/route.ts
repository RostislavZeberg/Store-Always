// src\app\api\ai-chat\route.ts
import { NextRequest, NextResponse } from "next/server";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";
import { z } from "zod";

const apiKey = process.env.OLLAMA_API_KEY;

if (!apiKey) {
  console.error("[AI DEBUG] ❌ OLLAMA_API_KEY is EMPTY! Check .env.local");
}

// Явно передаём Authorization header, чтобы openai-compatible не потерял ключ
const ollama = createOpenAICompatible({
  name: "ollama-cloud",
  baseURL: "https://ollama.com/v1",
  apiKey,
  headers: {
    Authorization: `Bearer ${apiKey ?? ""}`,
  },
});

const aiActionSchema = z.object({
  action: z.enum(["apply_filters", "check_order", "message"]),
  payload: z.record(z.string(), z.unknown()).optional(),
  message: z
    .string()
    .describe("Краткий и вежливый ответ пользователю на русском языке"),
});

export async function POST(req: NextRequest) {
  try {
    const { messages, catalogContext } = await req.json();

    const categories = catalogContext?.categories ?? [];
    const colors = catalogContext?.colors ?? [];

    const systemPrompt = `
Ты — AI-консультант интернет-магазина "StoreAlways".
ДОСТУПНЫЕ КАТЕГОРИИ: ${categories.join(", ") || "нет данных"}
ДОСТУПНЫЕ ЦВЕТА: ${colors.join(", ") || "нет данных"}

Твоя задача — преобразовать запрос пользователя в строгий JSON.
Правила:
1. Поиск товара: action="apply_filters". В payload передай { title?: string, price?: { min?: number, max?: number }, colors?: string[], categories?: string[] }. Используй ТОЛЬКО доступные категории и цвета (строго в нижнем регистре).
2. Вопрос про заказ: action="check_order". В payload передай { "orderId": "..." }.
3. Приветствие или общий вопрос: action="message".
Отвечай ТОЛЬКО валидным JSON, без markdown-обёрток.
`;

    const { text } = await generateText({
      model: ollama(process.env.OLLAMA_MODEL || "deepseek-v4.1-flash"),
      system: systemPrompt,
      messages,
      temperature: 0.1,
    });

    const cleaned = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) {
      throw new Error("Модель не вернула валидный JSON");
    }

    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    const validated = aiActionSchema.parse(parsed);

    return NextResponse.json(validated);
  } catch (error) {
    console.error("=== AI API ERROR ===");
    console.error(error);
    return NextResponse.json(
      {
        action: "message",
        message: "Извините, произошла ошибка сервера. Попробуйте позже.",
      },
      { status: 500 },
    );
  }
}
