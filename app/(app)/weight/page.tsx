"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { SectionTitle, StatCard, ProgressBar } from "@/components/ui";
import { WeightChart } from "@/components/charts";
import { goalProgress, weekAverage, weekDelta } from "@/lib/calculations";
import { lastDays, ruDate, shortLabel, todayKey } from "@/lib/dates";

const FEELINGS = ["😣", "🙁", "😐", "🙂", "😄"];

export default function WeightPage() {
  const { data, addWeight, addWater } = useStore();
  const { weights, profile, target, water } = data;
  const today = todayKey();
  const todayWater = water.find((w) => w.date === today)?.ml ?? 0;

  const [weight, setWeight] = useState(profile.currentWeight);
  const [waist, setWaist] = useState<number | "">("");
  const [chest, setChest] = useState<number | "">("");
  const [hips, setHips] = useState<number | "">("");
  const [arm, setArm] = useState<number | "">("");
  const [feeling, setFeeling] = useState<1 | 2 | 3 | 4 | 5>(4);

  function save() {
    addWeight({
      date: today, weight,
      waist: waist === "" ? undefined : +waist,
      chest: chest === "" ? undefined : +chest,
      hips: hips === "" ? undefined : +hips,
      arm: arm === "" ? undefined : +arm,
      feeling,
    });
  }

  const series = lastDays(30)
    .map((d) => {
      const w = weights.find((x) => x.date === d);
      return w ? { date: shortLabel(d), weight: w.weight, target: profile.targetWeight } : null;
    })
    .filter(Boolean) as { date: string; weight: number; target: number }[];

  const avg = weekAverage(weights);
  const delta = weekDelta(weights);
  const progress = goalProgress(profile);
  const recent = [...weights].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-800">Вес и замеры</h1>
        <p className="mt-1 text-ink-muted">Отслеживай тренд, а не отдельные цифры — вес колеблется каждый день.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Icon.weight width={16} height={16} />} label="Текущий вес" value={profile.currentWeight} unit="кг" accent="#4CB7E8" />
        <StatCard icon={<Icon.target width={16} height={16} />} label="Средний за неделю" value={avg ?? "—"} unit="кг" />
        <StatCard icon={<Icon.arrow width={16} height={16} />} label="Δ за неделю" value={delta != null ? `${delta > 0 ? "+" : ""}${delta}` : "—"} unit="кг" accent="#FF6A4D" />
        <StatCard icon={<Icon.target width={16} height={16} />} label="До цели" value={Math.abs(profile.currentWeight - profile.targetWeight).toFixed(1)} unit="кг" accent="#F5B945" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Chart */}
        <div className="card p-6 lg:col-span-2">
          <SectionTitle hint="30 дней">Динамика веса</SectionTitle>
          {series.length > 1 ? <WeightChart data={series} /> : <div className="grid h-[200px] place-items-center text-sm text-ink-muted">Добавь больше данных</div>}
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-sm font-semibold"><span>Прогресс к цели</span><span className="text-ink-muted">{progress}%</span></div>
            <ProgressBar value={progress} max={100} />
          </div>
        </div>

        {/* Add form */}
        <div className="card space-y-4 p-6">
          <SectionTitle>Новая запись</SectionTitle>
          <div>
            <label className="label">Вес, кг</label>
            <input className="input text-center font-display text-2xl font-700" type="number" step="0.1" inputMode="decimal" value={weight || ""} onChange={(e) => setWeight(e.target.value === "" ? 0 : +e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Measure label="Талия" v={waist} set={setWaist} />
            <Measure label="Грудь" v={chest} set={setChest} />
            <Measure label="Бёдра" v={hips} set={setHips} />
            <Measure label="Рука" v={arm} set={setArm} />
          </div>
          <div>
            <label className="label">Самочувствие</label>
            <div className="flex justify-between">
              {FEELINGS.map((f, i) => (
                <button key={i} onClick={() => setFeeling((i + 1) as 1 | 2 | 3 | 4 | 5)}
                  className={`grid h-11 w-11 place-items-center rounded-2xl text-xl transition ${feeling === i + 1 ? "bg-lime scale-110" : "bg-paper-sunken"}`}>{f}</button>
              ))}
            </div>
          </div>
          <button onClick={save} className="btn-accent w-full"><Icon.check width={18} height={18} /> Сохранить</button>
        </div>
      </div>

      {/* Water */}
      <div className="card p-6">
        <SectionTitle hint={`${(todayWater / 1000).toFixed(1)} / ${(target.water / 1000).toFixed(1)} л`}>Вода сегодня</SectionTitle>
        <ProgressBar value={todayWater} max={target.water} color="#4CB7E8" height={12} />
        <div className="mt-4 flex flex-wrap gap-2">
          {[250, 500, 750].map((ml) => (
            <button key={ml} onClick={() => addWater(ml)} className="btn-ghost text-sm">
              <Icon.water width={16} height={16} className="text-sky" /> +{ml} мл
            </button>
          ))}
        </div>
      </div>

      {/* Measurements history */}
      <div className="card p-6">
        <SectionTitle hint="последние записи">Замеры</SectionTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-bold uppercase tracking-wide text-ink-muted">
                <th className="pb-3">Дата</th><th className="pb-3">Вес</th><th className="pb-3">Талия</th>
                <th className="pb-3">Грудь</th><th className="pb-3">Бёдра</th><th className="pb-3">Рука</th><th className="pb-3">Сост.</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((w) => (
                <tr key={w.id} className="border-t border-line">
                  <td className="py-3 font-semibold">{ruDate(w.date)}</td>
                  <td className="py-3 font-700">{w.weight} кг</td>
                  <td className="py-3 text-ink-muted">{w.waist ? `${w.waist} см` : "—"}</td>
                  <td className="py-3 text-ink-muted">{w.chest ? `${w.chest} см` : "—"}</td>
                  <td className="py-3 text-ink-muted">{w.hips ? `${w.hips} см` : "—"}</td>
                  <td className="py-3 text-ink-muted">{w.arm ? `${w.arm} см` : "—"}</td>
                  <td className="py-3">{w.feeling ? FEELINGS[w.feeling - 1] : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Measure({ label, v, set }: { label: string; v: number | ""; set: (n: number | "") => void }) {
  return (
    <div>
      <label className="label">{label}, см</label>
      <input className="input" type="number" value={v} onChange={(e) => set(e.target.value === "" ? "" : +e.target.value)} />
    </div>
  );
}
