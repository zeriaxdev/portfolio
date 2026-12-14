import type { ReactNode } from "react";
import { seedFrom, tickRows } from "@/lib/ticks";

const COLS = 160;
const ROWS = 10;
const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** The header every page shares: a tick band (the hero's cousin), a mono label, a plain left-aligned title. */
export default function PageHead({
  label,
  title,
  lede,
  seed = "page",
  children,
}: {
  label: string;
  title: ReactNode;
  lede?: ReactNode;
  seed?: number | string;
  children?: ReactNode;
}) {
  const s = typeof seed === "number" ? seed : seedFrom(seed);
  // One path for the whole band: a few hundred ticks as rectangles, not a few hundred elements.
  const d = tickRows(s, COLS, ROWS)
    .map((t) => `M${r3(t.x)} ${r3(t.y)}h${r3(t.w)}v${t.h}h${r3(-t.w)}z`)
    .join("");

  return (
    <header className="page-head">
      <svg className="tick-band" viewBox={`0 0 ${COLS} ${ROWS}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={d} />
      </svg>
      <p className="t-label page-label">{label}</p>
      <h1 className="page-title">{title}</h1>
      {lede != null && (typeof lede === "string" ? <p className="page-lede">{lede}</p> : <div className="page-lede">{lede}</div>)}
      {children}
    </header>
  );
}
