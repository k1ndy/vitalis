import Anthropic from "@anthropic-ai/sdk";

/** Модель по умолчанию для всех AI-функций Vitalis. */
export const MODEL = "claude-opus-4-8";

export const hasAnthropic = () => !!process.env.ANTHROPIC_API_KEY;

/** Серверный клиент Claude. null, если ключ не задан — тогда фронт
 *  откатывается на локальную эвристику (приложение продолжает работать). */
export function getAnthropic() {
  if (!hasAnthropic()) return null;
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

/** Извлекает текст из ответа Messages API и парсит JSON
 *  (мы используем structured outputs, поэтому это валидный JSON по схеме). */
export function parseJSONResponse<T>(message: Anthropic.Message): T {
  const block = message.content.find((b) => b.type === "text");
  if (!block || block.type !== "text") throw new Error("Пустой ответ модели");
  return JSON.parse(block.text) as T;
}

export const AI_DISCLAIMER =
  "Это не медицинская консультация. При проблемах со здоровьем обратитесь к врачу.";
