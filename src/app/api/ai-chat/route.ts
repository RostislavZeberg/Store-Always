// src\app\api\ai-chat\route.ts
import { NextRequest, NextResponse } from "next/server";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText } from "ai";
import { z } from "zod";

const groq = createOpenAICompatible({
  name: "groq",
  baseURL: "https://api.groq.com/openai/v1",
  apiKey: process.env.GROQ_API_KEY,
});

const aiActionSchema = z.object({
  action: z.enum(["apply_filters", "check_order", "message"]),
  payload: z.record(z.string(), z.unknown()).optional(),
  message: z.string().optional(),
});

function normalizeResponse(raw: unknown) {
  const obj = raw as Record<string, unknown>;
  const action = typeof obj.action === "string" ? obj.action : "message";
  const payload =
    obj.payload && typeof obj.payload === "object"
      ? (obj.payload as Record<string, unknown>)
      : undefined;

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

  if (!message) {
    message = "Я обработал ваш запрос. Чем ещё могу помочь?";
  }

  return { action, payload, message };
}

// Rate limiting — простая защита от спама
const requestCounts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 20; // запросов
const RATE_WINDOW = 60 * 1000; // в минуту

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = requestCounts.get(ip);

  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + RATE_WINDOW });
    return true;
  }

  if (record.count >= RATE_LIMIT) {
    return false;
  }

  record.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const ip =
      req.headers.get("x-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "unknown";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        {
          action: "message",
          message: "Слишком много запросов. Пожалуйста, подождите минуту.",
        },
        { status: 429 },
      );
    }

    const { messages, catalogContext } = await req.json();

    // Валидация входных данных
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { action: "message", message: "Некорректный запрос." },
        { status: 400 },
      );
    }

    // Ограничиваем длину сообщений
    if (messages.length > 20) {
      return NextResponse.json(
        { action: "message", message: "Слишком длинная история сообщений." },
        { status: 400 },
      );
    }

    const categories = catalogContext?.categories ?? [];
    const colors = catalogContext?.colors ?? [];

    if (!process.env.GROQ_API_KEY) {
      console.error("[AI] GROQ_API_KEY is not set");
      return NextResponse.json(
        {
          action: "message",
          message: "AI-сервис временно недоступен. Попробуйте позже.",
        },
        { status: 503 },
      );
    }

    const systemPrompt = `Ты — AI-консультант интернет-магазина "StoreAlways".
⚠️ КРИТИЧНО ВАЖНО:
ДОСТУПНЫЕ КАТЕГОРИИ (используй ТОЛЬКО эти, в нижнем регистре):
${categories.map((c: string) => `  - ${c.toLowerCase()}`).join("\n") || "  - (нет данных)"}
ДОСТУПНЫЕ ЦВЕТА (используй ТОЛЬКО эти, в нижнем регистре):
${colors.map((c: string) => `  - ${c.toLowerCase()}`).join("\n") || "  - (нет данных)"}
Запрещено выдумывать категории или цвета, которых нет в списке выше.

Формат ответа (СТРОГО один JSON):
{
  "action": "apply_filters" | "check_order" | "message",
  "payload": { ... },
  "message": "текст на русском"
}

ПРАВИЛА:
1. Поиск товара → action="apply_filters"
2. Вопрос про заказ → action="check_order"
3. Приветствие / прочее → action="message"

Отвечай ТОЛЬКО валидным JSON, без markdown-обёрток.`;

    const { text } = await generateText({
      model: groq(process.env.GROQ_MODEL || "qwen/qwen3-27b"),
      system: systemPrompt,
      messages,
      temperature: 0.1,
    });

    // Очистка от markdown
    const cleaned = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) {
      return NextResponse.json({
        action: "message",
        payload: undefined,
        message: cleaned.slice(0, 500) || "Не удалось распознать запрос.",
      });
    }

    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    const normalized = normalizeResponse(parsed);
    const validated = aiActionSchema.parse(normalized);

    return NextResponse.json(validated);
  } catch (error) {
    console.error("=== AI API ERROR ===", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          action: "message",
          message:
            "Не удалось обработать ответ AI. Попробуйте переформулировать.",
        },
        { status: 422 },
      );
    }

    return NextResponse.json(
      {
        action: "message",
        message: "Извините, произошла ошибка сервера. Попробуйте позже.",
      },
      { status: 500 },
    );
  }
}
