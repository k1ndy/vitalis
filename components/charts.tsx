"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const axis = { fontSize: 11, fill: "#5A6157", fontWeight: 600 };
const tooltipStyle = {
  borderRadius: 14,
  border: "1px solid #E4E2D6",
  boxShadow: "0 8px 30px rgba(16,19,15,0.12)",
  fontSize: 12,
  fontWeight: 600,
};

export function WeightChart({ data }: { data: { date: string; weight: number; target?: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ left: -18, right: 8, top: 8 }}>
        <defs>
          <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9DE831" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#9DE831" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" stroke="#E4E2D6" vertical={false} />
        <XAxis dataKey="date" tick={axis} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis tick={axis} axisLine={false} tickLine={false} domain={["dataMin - 1", "dataMax + 1"]} width={42} />
        <Tooltip contentStyle={tooltipStyle} />
        {data.some((d) => d.target) && (
          <Line dataKey="target" stroke="#FF6A4D" strokeDasharray="5 5" dot={false} strokeWidth={2} />
        )}
        <Area dataKey="weight" stroke="#6FB80F" strokeWidth={3} fill="url(#wg)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function CaloriesChart({
  data,
  target,
}: {
  data: { date: string; calories: number }[];
  target: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ left: -18, right: 8, top: 8 }}>
        <CartesianGrid strokeDasharray="3 6" stroke="#E4E2D6" vertical={false} />
        <XAxis dataKey="date" tick={axis} axisLine={false} tickLine={false} />
        <YAxis tick={axis} axisLine={false} tickLine={false} width={42} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(16,19,15,0.04)" }} />
        <Bar dataKey="calories" radius={[8, 8, 0, 0]} maxBarSize={34}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.calories > target * 1.08 ? "#FF6A4D" : "#9DE831"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MacroChart({
  data,
}: {
  data: { date: string; Белки: number; Жиры: number; Углеводы: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ left: -18, right: 8, top: 8 }}>
        <CartesianGrid strokeDasharray="3 6" stroke="#E4E2D6" vertical={false} />
        <XAxis dataKey="date" tick={axis} axisLine={false} tickLine={false} />
        <YAxis tick={axis} axisLine={false} tickLine={false} width={42} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(16,19,15,0.04)" }} />
        <Bar dataKey="Белки" stackId="m" fill="#143A1E" maxBarSize={30} />
        <Bar dataKey="Жиры" stackId="m" fill="#F5B945" maxBarSize={30} />
        <Bar dataKey="Углеводы" stackId="m" fill="#9DE831" radius={[8, 8, 0, 0]} maxBarSize={30} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MiniLine({ data, color = "#6FB80F" }: { data: { v: number }[]; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height={48}>
      <LineChart data={data}>
        <Line dataKey="v" stroke={color} strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
