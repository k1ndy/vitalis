import type { ReactNode } from "react";

export function Ring({
  value,
  max,
  size = 120,
  stroke = 12,
  color = "#9DE831",
  label,
  sub,
}: {
  value: number;
  max: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: ReactNode;
  sub?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, max ? value / max : 0));
  const offset = c * (1 - pct);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} />
        <circle
          className="ring-value"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute text-center leading-none">
        <div className="font-display text-xl font-700 text-ink">{label}</div>
        {sub && <div className="mt-1 text-[11px] font-semibold text-ink-muted">{sub}</div>}
      </div>
    </div>
  );
}

export function ProgressBar({
  value,
  max,
  color = "#9DE831",
  height = 8,
}: {
  value: number;
  max: number;
  color?: string;
  height?: number;
}) {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  return (
    <div className="w-full rounded-full bg-paper-sunken" style={{ height }}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "good" | "warn" | "neutral" | "accent";
}) {
  const tones: Record<string, string> = {
    good: "bg-lime/20 text-forest",
    warn: "bg-coral/15 text-coral",
    neutral: "bg-paper-sunken text-ink-muted",
    accent: "bg-ink text-paper",
  };
  return <span className={`chip ${tones[tone]}`}>{children}</span>;
}

export function StatCard({
  icon,
  label,
  value,
  unit,
  trend,
  accent = "#9DE831",
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  unit?: string;
  trend?: { text: string; tone: "good" | "warn" | "neutral" };
  accent?: string;
}) {
  return (
    <div className="stat-card animate-fade-up">
      <div
        className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-15 blur-xl"
        style={{ background: accent }}
      />
      <div className="flex items-center gap-2 text-ink-muted">
        <span className="grid h-8 w-8 place-items-center rounded-xl" style={{ background: `${accent}22`, color: "#143A1E" }}>
          {icon}
        </span>
        <span className="text-sm font-semibold">{label}</span>
      </div>
      <div className="mt-3 flex items-end gap-1">
        <span className="font-display text-3xl font-700 leading-none text-ink">{value}</span>
        {unit && <span className="mb-0.5 text-sm font-semibold text-ink-muted">{unit}</span>}
      </div>
      {trend && (
        <div className="mt-2">
          <Chip tone={trend.tone}>{trend.text}</Chip>
        </div>
      )}
    </div>
  );
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between">
      <h2 className="font-display text-lg font-700 text-ink">{children}</h2>
      {hint && <span className="text-xs font-semibold text-ink-muted">{hint}</span>}
    </div>
  );
}
