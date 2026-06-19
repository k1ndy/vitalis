export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function lastDays(n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

const WD = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
export function shortLabel(key: string) {
  const d = new Date(key);
  return `${d.getDate()}.${d.getMonth() + 1}`;
}
export function weekday(key: string) {
  return WD[new Date(key).getDay()];
}
export function ruDate(key: string) {
  const months = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  const d = new Date(key);
  return `${d.getDate()} ${months[d.getMonth()]}`;
}
