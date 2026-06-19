import type { SVGProps } from "react";

const base = (p: SVGProps<SVGSVGElement>) => ({
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...p,
});

export const Icon = {
  dashboard: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>
  ),
  meal: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M4 3v7a2 2 0 0 0 2 2h0V3M6 3v18M14 8a4 4 0 0 0 4 4v9M18 3c-1.5 0-3 1.8-3 4s1.5 4 3 4" /></svg>
  ),
  workout: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M6.5 6.5 17.5 17.5M4 8l-1 1 4 4M20 16l1-1-4-4M8 4l-1 1M16 20l1-1M3 11l2 2M19 11l2 2" /></svg>
  ),
  weight: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
  ),
  photo: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><rect x="3" y="5" width="18" height="15" rx="2.5" /><circle cx="12" cy="12.5" r="3.2" /><path d="M8 5l1.2-2h5.6L16 5" /></svg>
  ),
  ai: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /><circle cx="12" cy="12" r="4.5" /><path d="M12 9.5v5M9.5 12h5" /></svg>
  ),
  target: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></svg>
  ),
  trophy: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M7 4h10v4a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M9 19h6M10 16v3M14 16v3" /></svg>
  ),
  user: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 4-6 8-6s8 2 8 6" /></svg>
  ),
  settings: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>
  ),
  crown: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M3 7l4 4 5-7 5 7 4-4-2 12H5L3 7Z" /></svg>
  ),
  coach: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><circle cx="9" cy="8" r="3.2" /><path d="M3 19c0-3 3-5 6-5s6 2 6 5M16 11l2 2 4-4" /></svg>
  ),
  water: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" /></svg>
  ),
  flame: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M12 3c1 3 4 4 4 8a4 4 0 0 1-8 0c0-1.5.5-2.5 1-3 .3 1 1 1.5 1.5 1.5C10 7 11 4.5 12 3Z" /></svg>
  ),
  plus: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>
  ),
  check: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M4 12l5 5L20 6" /></svg>
  ),
  spark: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z" /></svg>
  ),
  arrow: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
  ),
  logo: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M3 13h4l2-7 4 14 2-7h6" /></svg>
  ),
  bell: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base(p)}><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2 2 0 0 0 4 0" /></svg>
  ),
};
