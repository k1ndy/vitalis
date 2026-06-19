"use client";

import { estimateFromText, estimateFromPhoto } from "./food-db";
import type { MealItem } from "./types";
import type { Insight } from "./ai";

export interface FoodEstimate {
  items: MealItem[];
  note?: string;
  source: "ai" | "local";
}

function fileToBase64(file: File): Promise<{ data: string; mediaType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const data = result.split(",")[1] ?? "";
      resolve({ data, mediaType: file.type || "image/jpeg" });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Оценка еды: сначала пробуем живой Claude, при недоступности — локальная эвристика. */
export async function estimateFood(input: { text?: string; file?: File }): Promise<FoodEstimate> {
  try {
    const body: { text?: string; imageBase64?: string; mediaType?: string } = {};
    if (input.text) body.text = input.text;
    if (input.file) {
      const { data, mediaType } = await fileToBase64(input.file);
      body.imageBase64 = data;
      body.mediaType = mediaType;
    }

    const res = await fetch("/api/ai/estimate-food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const data = (await res.json()) as { items: MealItem[]; note?: string };
      if (data.items?.length) return { items: data.items, note: data.note, source: "ai" };
    }
  } catch {
    /* падаем в локальный режим */
  }

  // fallback
  const items = input.file ? estimateFromPhoto().items : estimateFromText(input.text ?? "");
  return { items, source: "local" };
}

/** Недельный AI-разбор: живой Claude, при недоступности — локальный fallback. */
export async function weeklyReport(
  summary: unknown,
  fallback: Insight
): Promise<{ insight: Insight; source: "ai" | "local" }> {
  try {
    const res = await fetch("/api/ai/weekly-report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ summary }),
    });
    if (res.ok) {
      const insight = (await res.json()) as Insight;
      if (insight?.headline) return { insight, source: "ai" };
    }
  } catch {
    /* fallback */
  }
  return { insight: fallback, source: "local" };
}
