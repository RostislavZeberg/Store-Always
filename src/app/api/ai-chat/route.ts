// src\app\api\ai-chat\route.ts
import { NextRequest, NextResponse } from "next/server";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";
import { z } from "zod";

// Провайдер Groq (OpenAI-совместимый API)
const groq = createOpenAICompatible({
  name: "groq",
  baseURL: "https://api.groq.com/openai/v1",
  apiKey: process.env.GROQ_API_KEY,
});

// Гибкая схема: message опционален, т.к. модели иногда кладут текст в payload
const aiActionSchema = z.object({
  action: z.enum(["apply_filters", "check_order", "message"]),
  payload: z.record(z.string(), z.unknown()).optional(),
  message: z.string().optional(),
});

/**
 * Нормализатор ответа модели.
 * LLM (особенно Qwen) часто возвращают текст в разных местах:
 *  - message (правильно)
 *  - payload.text
 *  - payload.message
 *  - content
 * Эта функция приводит всё к единому формату.
 */
function normalizeResponse(raw: unknown) {
  const obj = raw as Record<string, unknown>;

  const action = typeof obj.action === "string" ? obj.action : "message";

  const payload =
    obj.payload && typeof obj.payload === "object"
      ? (obj.payload as Record<string, unknown>)
      : undefined;

  // Ищем текст в нескольких местах
  let message: string | undefined =
    typeof obj.message === "string" ? obj.message : undefined;

  if (!message && payload) {
    message =
      (typeof payload.text === "string" && payload.text) ||
      (typeof payload.message === "string" && payload.message) ||
      undefined;
  }

  if (!message && typeof obj.content === "string") {
    message = obj.content;
  }

  // Финальный fallback
  if (!message) {
    message = "Я обработал ваш запрос. Чем ещё могу помочь?";
  }

  return { action, payload, message };
}

export async function POST(req: NextRequest) {
  try {
    const { messages, catalogContext } = await req.json();

    const categories = catalogContext?.categories ?? [];
    const colors = catalogContext?.colors ?? [];

    if (!process.env.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY не задан в .env.local");
    }

    // Few-shot промпт: явно показываем модели ЭТАЛОННЫЙ формат ответа
    const systemPrompt = `Ты — AI-консультант интернет-магазина "StoreAlways".

⚠️ КРИТИЧНО ВАЖНО:
ДОСТУПНЫЕ КАТЕГОРИИ (используй ТОЛЬКО эти, в нижнем регистре):
${categories.map((c: string) => `  - ${c.toLowerCase()}`).join("\n") || "  - (нет данных)"}

ДОСТУПНЫЕ ЦВЕТА (используй ТОЛЬКО эти, в нижнем регистре):
${colors.map((c: string) => `  - ${c.toLowerCase()}`).join("\n") || "  - (нет данных)"}

Запрещено выдумывать категории или цвета, которых нет в списке выше.
Если пользователь спрашивает про товар, которого нет в категориях — верни action="message" и вежливо скажи, что такой категории нет.

Формат ответа (СТРОГО один JSON, поля message и action на ВЕРХНЕМ уровне):
{
  "action": "apply_filters" | "check_order" | "message",
  "payload": { ... },
  "message": "текст на русском"
}

ПРАВИЛА:
1. Поиск товара → action="apply_filters"
   payload = { "title": "...", "price": { "min": 0, "max": 10000 }, "colors": ["красный"], "categories": ["самокаты"] }
   ⚠️ categories и colors — ТОЛЬКО из списка выше, в НИЖНЕМ регистре.
   ⚠️ Если пользователь написал "самокат" (ед.ч.) — используй категорию "самокаты" (мн.ч.) из списка.

2. Вопрос про заказ → action="check_order"
   payload = { "orderId": "12345" }

3. Приветствие / вопрос про несуществующую категорию → action="message"
   payload = null

ПРИМЕРЫ:

Запрос: "привет"
Ответ: {"action":"message","payload":null,"message":"Здравствуйте! Я AI-консультант StoreAlways. Чем помочь?"}

Запрос: "красный самокат до 15000"
Ответ: {"action":"apply_filters","payload":{"colors":["красный"],"categories":["самокаты"],
"price":{"min":0,"max":15000}},"message":"Нашёл красные самокаты до 15 000 ₽!"}

Запрос: "покажи телефоны"
Ответ: {"action":"apply_filters","payload":{"categories":["телефоны"]},"message":"Показываю все телефоны из каталога."}

Запрос: "хочу хоккейную клюшку"
Ответ: {"action":"message","payload":null,"message":"К сожалению, у нас нет категории «хоккейная клюшка». 
Доступны: самокаты, велосипеды, гаджеты, телефоны и другие. Что-то из этого вас интересует?"}

Запрос: "где мой заказ 12345"
Ответ: {"action":"check_order","payload":{"orderId":"12345"},"message":"Проверяю статус вашего заказа..."}

ВАЖНО: Поле "message" ВСЕГДА на верхнем уровне. НЕ клади текст в payload.text.
Отвечай ТОЛЬКО валидным JSON, без markdown-обёрток, без пояснений.`;

    const { text } = await generateText({
      model: groq(process.env.GROQ_MODEL || "qwen/qwen3.8-27b"),
      system: systemPrompt,
      messages,
      temperature: 0.1,
    });

    console.log("[AI RAW RESPONSE]:", text);

    // Очистка от markdown-обёрток
    const cleaned = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    // Ищем границы JSON
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) {
      // Fallback: если модель вернула просто текст
      return NextResponse.json({
        action: "message",
        payload: undefined,
        message:
          cleaned.slice(0, 500) ||
          "Не удалось распознать запрос. Попробуйте переформулировать.",
      });
    }

    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    const normalized = normalizeResponse(parsed);

    // Валидируем уже нормализованный объект
    const validated = aiActionSchema.parse(normalized);

    console.log("[AI VALIDATED OBJECT]:", validated);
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
