"use client";

import { useRef } from "react";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/icons";
import { SectionTitle } from "@/components/ui";
import { ruDate } from "@/lib/dates";

export default function PhotosPage() {
  const { data, addPhoto } = useStore();
  const { photos, profile } = data;
  const inputRef = useRef<HTMLInputElement>(null);
  const isPremium = profile.plan !== "free";
  const limit = isPremium ? Infinity : 4;

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      alert("Файл слишком большой — максимум 8 МБ.");
      e.target.value = "";
      return;
    }
    await addPhoto(file);
    e.target.value = "";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-800">Фото прогресса</h1>
          <p className="mt-1 text-ink-muted">Делай фото раз в неделю при одном свете — так виден настоящий результат.</p>
        </div>
        <button onClick={() => inputRef.current?.click()} disabled={photos.length >= limit} className="btn-accent disabled:opacity-50">
          <Icon.photo width={18} height={18} /> Загрузить фото
        </button>
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={onFile} />
      </div>

      {!isPremium && (
        <div className="card flex items-center gap-3 p-4">
          <Icon.crown width={20} height={20} className="text-amber" />
          <p className="text-sm font-semibold text-ink-soft">Бесплатно — до 4 фото. В Premium фото без ограничений и сравнение «было/стало».</p>
        </div>
      )}

      {photos.length >= 2 && (
        <div className="card p-6">
          <SectionTitle hint="было → стало">Сравнение</SectionTitle>
          <div className="grid grid-cols-2 gap-4">
            {[photos[photos.length - 1], photos[0]].map((p, i) => (
              <figure key={p.id} className="overflow-hidden rounded-2xl bg-paper-sunken">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="прогресс" className="aspect-[3/4] w-full object-cover" />
                <figcaption className="p-3 text-center text-sm font-semibold text-ink-muted">{i === 0 ? "Раньше" : "Сейчас"} · {ruDate(p.date)}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      <div className="card p-6">
        <SectionTitle hint={`${photos.length} фото`}>Все фото</SectionTitle>
        {photos.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((p) => (
              <figure key={p.id} className="group overflow-hidden rounded-2xl bg-paper-sunken">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="прогресс" className="aspect-[3/4] w-full object-cover transition group-hover:scale-105" />
                <figcaption className="p-2 text-center text-xs font-semibold text-ink-muted">{ruDate(p.date)}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="grid place-items-center gap-3 py-12 text-center">
            <span className="text-4xl">📸</span>
            <p className="font-display font-700">Пока нет фото</p>
            <p className="max-w-sm text-sm text-ink-muted">Загрузи первое фото — потом увидишь сравнение «было/стало». Фото видишь только ты.</p>
          </div>
        )}
      </div>
      <p className="text-xs text-ink-muted">🔒 Фото приватны и хранятся только в твоём аккаунте.</p>
    </div>
  );
}
