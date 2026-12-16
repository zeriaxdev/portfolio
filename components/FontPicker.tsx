"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type FontOption = {
  id: string;
  label: string;
  family: string; // css font-family value
  group: string;
};

export const FONT_OPTIONS: FontOption[] = [
  { id: "suisse", label: "Suisse Int'l (default)", family: `"Suisse Int'l", "Suisse Int'l Trial", "SuisseIntl", ui-sans-serif, system-ui, sans-serif`, group: "Core" },
  { id: "inter", label: "Inter (production fallback)", family: '"Inter Arrows", var(--font-inter), ui-sans-serif, system-ui, sans-serif', group: "Core" },
  { id: "sohne", label: "Söhne (trial)", family: '"Sohne Trial", "Söhne", "Test Söhne", ui-sans-serif, system-ui, sans-serif', group: "Core" },
  { id: "system", label: "System UI", family: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif', group: "Core" },
  { id: "diatype", label: "Diatype", family: '"Diatype Trial", ui-sans-serif, system-ui, sans-serif', group: "Dinamo" },
  { id: "favorit", label: "Favorit", family: '"Favorit Trial", ui-sans-serif, system-ui, sans-serif', group: "Dinamo" },
  { id: "whyte", label: "Whyte", family: '"Whyte Trial", ui-sans-serif, system-ui, sans-serif', group: "Dinamo" },
  { id: "monument-grotesk", label: "Monument Grotesk", family: '"Monument Grotesk Trial", ui-sans-serif, system-ui, sans-serif', group: "Dinamo" },
  { id: "oracle", label: "Oracle", family: '"Oracle Trial", ui-sans-serif, system-ui, sans-serif', group: "Dinamo" },
  { id: "repro", label: "Repro", family: '"Repro Trial", ui-sans-serif, system-ui, sans-serif', group: "Dinamo" },
  { id: "untitled-sans", label: "Untitled Sans", family: '"Untitled Sans Trial", ui-sans-serif, system-ui, sans-serif', group: "Klim" },
  { id: "national-2", label: "National 2", family: '"National 2 Trial", ui-sans-serif, system-ui, sans-serif', group: "Klim" },
  { id: "founders-grotesk", label: "Founders Grotesk", family: '"Founders Grotesk Trial", ui-sans-serif, system-ui, sans-serif', group: "Klim" },
  { id: "calibre", label: "Calibre", family: '"Calibre Trial", ui-sans-serif, system-ui, sans-serif', group: "Klim" },
  { id: "metric", label: "Metric", family: '"Metric Trial", ui-sans-serif, system-ui, sans-serif', group: "Klim" },
  { id: "matter", label: "Matter", family: '"Matter Trial", ui-sans-serif, system-ui, sans-serif', group: "Displaay" },
  { id: "season", label: "Season Sans", family: '"Season Sans Trial", ui-sans-serif, system-ui, sans-serif', group: "Displaay" },
  { id: "roobert", label: "Roobert", family: '"Roobert Trial", ui-sans-serif, system-ui, sans-serif', group: "Displaay" },
  { id: "neue-montreal", label: "Neue Montreal (download)", family: '"PP Neue Montreal", "PPNeueMontreal", ui-sans-serif, system-ui, sans-serif', group: "To download" },
  { id: "euclid-circular", label: "Euclid Circular (download)", family: '"Euclid Circular A", "Euclid Circular A Trial", ui-sans-serif, system-ui, sans-serif', group: "To download" },
  { id: "britti-sans", label: "Britti Sans", family: '"Britti Sans Trial", "Britti Sans", ui-sans-serif, system-ui, sans-serif', group: "Trials" },
  { id: "gt-america", label: "GT America", family: '"GT America Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-walsheim", label: "GT Walsheim", family: '"GT Walsheim Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-alpina", label: "GT Alpina", family: '"GT Alpina Trial", ui-serif, Georgia, serif', group: "GT Trials" },
  { id: "gt-sectra", label: "GT Sectra", family: '"GT Sectra Trial", ui-serif, Georgia, serif', group: "GT Trials" },
  { id: "gt-pressura", label: "GT Pressura", family: '"GT Pressura Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-flexa", label: "GT Flexa", family: '"GT Flexa Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-planar", label: "GT Planar", family: '"GT Planar Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-standard", label: "GT Standard", family: '"GT Standard Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-cinetype", label: "GT Cinetype", family: '"GT Cinetype Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-maru", label: "GT Maru", family: '"GT Maru Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-zirkon", label: "GT Zirkon", family: '"GT Zirkon Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-haptik", label: "GT Haptik", family: '"GT Haptik Trial", ui-sans-serif, system-ui, sans-serif', group: "GT Trials" },
  { id: "gt-super", label: "GT Super", family: '"GT Super Trial", ui-serif, Georgia, serif', group: "GT Trials" },
];

/** True when at least one quoted family in the stack actually renders (installed or @font-face). */
async function renders(family: string) {
  const names = [...family.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  if (names.length === 0 || family.includes("var(")) return true;
  await Promise.all(names.map((n) => document.fonts.load(`16px "${n}"`).catch(() => [])));
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return true;
  const probe = "Hamburgefonstiv 0123";
  return names.some((n) =>
    ["monospace", "serif"].some((fb) => {
      c.font = `40px ${fb}`;
      const base = c.measureText(probe).width;
      c.font = `40px "${n}", ${fb}`;
      return c.measureText(probe).width !== base;
    })
  );
}

/* Rough licence cost for a personal site, from the foundries' own pages
   (Dec 2026). "?" = not published or unconfirmed; ask the foundry. */
const PRICE: Record<string, string> = {
  suisse: "student 50 CHF?", inter: "free", system: "free", sohne: "Klim, $$$",
  "neue-montreal": "free personal", "euclid-circular": "student 50 CHF?",
  Dinamo: "student pack €55?", Klim: "paid, by pageviews", Displaay: "paid", Trials: "paid", "GT Trials": "paid",
};
const priceOf = (f: FontOption) => PRICE[f.id] ?? PRICE[f.group] ?? "";

export function fontFamilyForId(id: string) {
  return FONT_OPTIONS.find((f) => f.id === id)?.family ?? FONT_OPTIONS[0].family;
}

export function FontPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [missing, setMissing] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) return;
    let live = true;
    Promise.all(FONT_OPTIONS.map(async (f) => [f.id, await renders(f.family)] as const)).then((r) => {
      if (live) setMissing(new Set(r.filter(([, ok]) => !ok).map(([id]) => id)));
    });
    return () => { live = false; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [open]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return FONT_OPTIONS;
    return FONT_OPTIONS.filter((f) => f.label.toLowerCase().includes(s) || f.group.toLowerCase().includes(s) || f.id.includes(s));
  }, [q]);

  const current = FONT_OPTIONS.find((f) => f.id === value) ?? FONT_OPTIONS[0];

  return (
    <div ref={ref} style={{ position: "fixed", left: 16, bottom: 16, zIndex: 9999, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          background: "rgba(255,255,255,0.92)", color: "#111", border: "1px solid rgba(0,0,0,0.12)",
          borderRadius: 10, padding: "8px 12px", fontSize: 12, lineHeight: 1.2, cursor: "pointer",
          boxShadow: "0 4px 16px rgba(0,0,0,0.08)", backdropFilter: "blur(8px)", maxWidth: 260,
        }}
        title="Font picker"
      >
        <span style={{ opacity: 0.6 }}>Font: </span>
        <span style={{ fontFamily: current.family }}>{current.label}</span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute", left: 0, bottom: "calc(100% + 8px)", width: 320, maxHeight: 420,
            overflow: "hidden", display: "flex", flexDirection: "column",
            background: "rgba(255,255,255,0.96)", color: "#111", border: "1px solid rgba(0,0,0,0.12)",
            borderRadius: 12, boxShadow: "0 12px 32px rgba(0,0,0,0.14)", backdropFilter: "blur(10px)",
          }}
        >
          <div style={{ padding: 10, borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search fonts..."
              style={{
                width: "100%", padding: "8px 10px", fontSize: 12, borderRadius: 8,
                border: "1px solid rgba(0,0,0,0.14)", outline: "none", background: "#fff", color: "#111",
              }}
            />
          </div>
          <div style={{ overflow: "auto", padding: 6 }}>
            {filtered.length === 0 && <div style={{ padding: 10, fontSize: 12, opacity: 0.6 }}>No fonts found.</div>}
            {filtered.map((f) => {
              const active = f.id === value;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => { onChange(f.id); setOpen(false); setQ(""); }}
                  style={{
                    display: "flex", width: "100%", textAlign: "left", alignItems: "baseline", justifyContent: "space-between",
                    gap: 10, padding: "9px 10px", border: 0, borderRadius: 8, cursor: "pointer",
                    background: active ? "rgba(0,0,0,0.06)" : "transparent", color: "#111",
                  }}
                >
                  <span style={{ fontFamily: f.family, fontSize: 15, lineHeight: 1.2, opacity: missing.has(f.id) ? 0.35 : 1 }}>{f.label}</span>
                  <span style={{ fontSize: 10, opacity: 0.45, flexShrink: 0 }}>{missing.has(f.id) ? "not installed" : [f.group, priceOf(f)].filter(Boolean).join(" · ")}</span>
                </button>
              );
            })}
          </div>
          <div style={{ padding: "8px 10px", borderTop: "1px solid rgba(0,0,0,0.08)", fontSize: 10, opacity: 0.55 }}>
            Greyed fonts aren’t installed: put the trial .otf in ~/Library/Fonts. Trials stay local-only.
          </div>
        </div>
      )}
    </div>
  );
}
