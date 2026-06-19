"use client";

import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { ProgressBar, SectionTitle, Chip } from "@/components/ui";
import { computeStreak, level } from "@/lib/calculations";

const BADGES = [
  { emoji: "🌱", title: "Первый шаг", desc: "Первая запись", got: true },
  { emoji: "🔥", title: "Неделя огня", desc: "7 дней подряд", got: true },
  { emoji: "🏋️", title: "Силач", desc: "10 тренировок", got: true },
  { emoji: "🥗", title: "Чистое питание", desc: "Белок 7 дней", got: false },
  { emoji: "💧", title: "Гидро", desc: "Норма воды 7 дней", got: false },
  { emoji: "📸", title: "До/После", desc: "4 фото прогресса", got: false },
  { emoji: "🏆", title: "Марафонец", desc: "30 дней в app", got: false },
  { emoji: "⚡", title: "Уровень 10", desc: "Достигни 10 ур.", got: false },
];

export default function ChallengesPage() {
  const { data } = useStore();
  const streak = computeStreak(data.meals, data.workouts, data.weights);
  const xp = data.meals.length * 8 + data.workouts.length * 20 + data.weights.length * 6;
  const lvl = level(xp);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-800">Челленджи</h1>
        <p className="mt-1 text-ink-muted">Маленькие цели, которые держат мотивацию каждый день.</p>
      </div>

      {/* Level banner */}
      <div className="card overflow-hidden bg-ink p-6 text-paper">
        <div className="flex flex-wrap items-center gap-6">
          <div className="grid h-20 w-20 place-items-center rounded-3xl bg-lime font-display text-3xl font-800 text-forest">{lvl.level}</div>
          <div className="flex-1">
            <div className="flex items-center gap-2"><span className="font-display text-xl font-700">Уровень {lvl.level}</span><Chip tone="accent">🔥 {streak} дней</Chip></div>
            <p className="mt-1 text-sm text-paper/70">До следующего уровня — {lvl.toNext} XP</p>
            <div className="mt-2 h-2.5 w-full max-w-md rounded-full bg-paper/15">
              <div className="h-full rounded-full bg-lime" style={{ width: `${lvl.progress}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Active challenges */}
      <div className="card p-6">
        <SectionTitle hint="в процессе">Активные челленджи</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          {data.challenges.filter((c) => c.active).map((c) => (
            <div key={c.id} className="rounded-2xl border border-line bg-paper-sunken p-5">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{c.icon}</span>
                <div className="flex-1">
                  <div className="font-display font-700">{c.title}</div>
                  <div className="text-xs font-semibold text-ink-muted">{c.description}</div>
                </div>
                <span className="font-display text-sm font-700">{Math.round((c.progress / c.goal) * 100)}%</span>
              </div>
              <div className="mt-3"><ProgressBar value={c.progress} max={c.goal} /></div>
              <div className="mt-1.5 text-right text-xs font-semibold text-ink-muted">{c.progress} / {c.goal} {c.unit}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Badges */}
      <div className="card p-6">
        <SectionTitle hint="достижения">Бейджи</SectionTitle>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {BADGES.map((b) => (
            <div key={b.title} className={`rounded-2xl border p-4 text-center transition ${b.got ? "border-lime bg-lime/10" : "border-line bg-paper-sunken opacity-60"}`}>
              <div className={`text-4xl ${b.got ? "" : "grayscale"}`}>{b.emoji}</div>
              <div className="mt-2 font-display text-sm font-700">{b.title}</div>
              <div className="text-[11px] font-semibold text-ink-muted">{b.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Social */}
      <div className="card flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-lime/20 text-2xl">👥</span>
        <div className="flex-1">
          <div className="font-display font-700">Зови друзей и соревнуйтесь</div>
          <p className="text-sm text-ink-muted">Делись прогрессом без показа веса, создавай группы и проходите челленджи вместе.</p>
        </div>
        <button className="btn-ghost shrink-0"><Icon.plus width={16} height={16} /> Пригласить друга</button>
      </div>
    </div>
  );
}
