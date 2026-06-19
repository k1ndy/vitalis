import type { MealItem } from "./types";

/** Per 100 g: calories, protein, fat, carbs. Lightweight on-device estimator
 *  that imitates the AI food-recognition flow without an external key. */
interface FoodRow {
  keys: string[];
  per100: [number, number, number, number];
  portion: number; // default grams of a typical portion
}

export const FOOD_DB: FoodRow[] = [
  { keys: ["плов"], per100: [210, 8, 9, 24], portion: 300 },
  { keys: ["гречка", "гречневая"], per100: [110, 4, 1, 21], portion: 200 },
  { keys: ["рис", "рисовая"], per100: [130, 2.7, 0.3, 28], portion: 200 },
  { keys: ["курица", "куриная", "грудка"], per100: [165, 31, 3.6, 0], portion: 180 },
  { keys: ["говядина", "мясо"], per100: [250, 26, 17, 0], portion: 180 },
  { keys: ["яйцо", "яйца", "омлет"], per100: [155, 13, 11, 1.1], portion: 120 },
  { keys: ["творог"], per100: [120, 18, 5, 3], portion: 200 },
  { keys: ["салат", "овощи", "овощной"], per100: [90, 1.5, 7, 5], portion: 150 },
  { keys: ["хлеб", "булка"], per100: [260, 8, 3, 49], portion: 60 },
  { keys: ["суп", "борщ"], per100: [60, 3, 3, 5], portion: 350 },
  { keys: ["паста", "макароны", "спагетти"], per100: [157, 5.8, 1, 30], portion: 250 },
  { keys: ["картофель", "картошка", "пюре"], per100: [90, 2, 0.4, 17], portion: 200 },
  { keys: ["рыба", "лосось", "тунец"], per100: [180, 22, 10, 0], portion: 180 },
  { keys: ["банан"], per100: [95, 1.1, 0.3, 23], portion: 120 },
  { keys: ["яблоко"], per100: [52, 0.3, 0.2, 14], portion: 150 },
  { keys: ["орехи", "миндаль", "грецкие"], per100: [600, 20, 54, 13], portion: 30 },
  { keys: ["сыр"], per100: [350, 25, 27, 2], portion: 40 },
  { keys: ["йогурт"], per100: [60, 5, 1.5, 7], portion: 150 },
  { keys: ["протеин", "шейк"], per100: [380, 75, 6, 8], portion: 30 },
  { keys: ["кофе"], per100: [2, 0.1, 0, 0], portion: 200 },
  { keys: ["чай"], per100: [1, 0, 0, 0], portion: 200 },
  { keys: ["сахар", "с сахаром"], per100: [400, 0, 0, 100], portion: 10 },
  { keys: ["шоколад", "конфета"], per100: [535, 6, 30, 60], portion: 30 },
  { keys: ["пицца"], per100: [266, 11, 10, 33], portion: 250 },
  { keys: ["бургер"], per100: [295, 17, 14, 24], portion: 220 },
  { keys: ["каша", "овсянка", "овсяная"], per100: [88, 3, 1.7, 15], portion: 250 },
  { keys: ["бобовые", "фасоль", "чечевица", "нут"], per100: [120, 9, 0.5, 20], portion: 200 },
];

function makeItem(name: string, row: FoodRow, grams: number): MealItem {
  const k = grams / 100;
  return {
    name: name.charAt(0).toUpperCase() + name.slice(1),
    grams: Math.round(grams),
    calories: Math.round(row.per100[0] * k),
    protein: +(row.per100[1] * k).toFixed(1),
    fat: +(row.per100[2] * k).toFixed(1),
    carbs: +(row.per100[3] * k).toFixed(1),
  };
}

/** Parse a free-text meal description into estimated items.
 *  e.g. "плов, салат, чай с сахаром" → 3 items with calories & macros. */
export function estimateFromText(text: string): MealItem[] {
  const parts = text
    .toLowerCase()
    .split(/[,;\n]|\bи\b/)
    .map((p) => p.trim())
    .filter(Boolean);

  const items: MealItem[] = [];
  for (const part of parts) {
    // explicit grams? e.g. "курица 200 г"
    const gramMatch = part.match(/(\d+)\s*(г|гр|g)/);
    const row = FOOD_DB.find((f) => f.keys.some((k) => part.includes(k)));
    if (row) {
      const grams = gramMatch ? parseInt(gramMatch[1]) : row.portion;
      const name = row.keys[0];
      items.push(makeItem(name, row, grams));
    } else if (part.length > 1) {
      // unknown — fall back to a neutral estimate
      items.push({
        name: part.charAt(0).toUpperCase() + part.slice(1),
        grams: 150,
        calories: 200,
        protein: 8,
        fat: 8,
        carbs: 22,
      });
    }
  }
  return items;
}

/** Imitates a photo-recognition response for the demo. */
export function estimateFromPhoto(): { items: MealItem[]; confidence: number } {
  const guesses = ["курица", "рис", "салат"];
  const items = guesses
    .map((g) => {
      const row = FOOD_DB.find((f) => f.keys.includes(g))!;
      return makeItem(g, row, row.portion);
    });
  return { items, confidence: 0.72 };
}
