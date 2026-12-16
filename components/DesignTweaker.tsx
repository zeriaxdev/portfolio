"use client";

import { useEffect, useState } from "react";
import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";
import { FontPicker, fontFamilyForId } from "@/components/FontPicker";

type FontScope = "site" | "headings" | "body";

function applyFont(fontId: string, scope: FontScope) {
  const root = document.documentElement;
  const body = document.body;
  const stack = fontFamilyForId(fontId);
  const mono = `"Suisse Int'l Mono", "Suisse Int'l Mono Trial", var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace`;
  const suisse = `"Suisse Int'l", "Suisse Int'l Trial", "SuisseIntl", ui-sans-serif, system-ui, sans-serif`;

  root.dataset.font = fontId;
  root.dataset.fontScope = scope;
  root.style.setProperty("--font-mono-override", mono);

  root.style.removeProperty("--font-sans-override");
  root.style.removeProperty("--font-heading-override");
  root.style.removeProperty("--font-body-override");

  if (scope === "site") {
    root.style.setProperty("--font-sans-override", stack);
    root.style.setProperty("--font-sans", stack);
    body.style.fontFamily = stack;
  } else if (scope === "headings") {
    root.style.setProperty("--font-heading-override", stack);
    root.style.setProperty("--font-sans", suisse);
    body.style.fontFamily = `var(--font-body-override, ${suisse})`;
  } else {
    root.style.setProperty("--font-body-override", stack);
    root.style.setProperty("--font-sans", suisse);
    body.style.fontFamily = stack;
  }
}

export default function DesignTweaker() {
  // null until the stored choice is read, so nothing saves the default over it.
  const [stored, setFont] = useState<string | null>(null);
  const font = stored ?? "suisse";

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("zeriax-font"); } catch {}
    setFont(saved ?? "suisse");
  }, []);

  const values = useDialKit(
    "Design",
    {
      scope: {
        type: "select",
        options: ["site", "headings", "body"] as FontScope[],
        default: "site" as FontScope,
      },
      // Defaults mirror styles/tokens.css (20px / 1.3 / normal tracking).
      bodySize: [1.25, 0.95, 1.6, 0.01],
      leading: [1.3, 1.1, 1.7, 0.01],
      tracking: [0, -0.04, 0.02, 0.001],
    },
    { id: "zeriax-design-v6", persist: true, defaultCollapsed: true }
  );

  useEffect(() => {
    applyFont(font, values.scope as FontScope);
    if (stored) try { localStorage.setItem("zeriax-font", stored); } catch {}
    const root = document.documentElement;
    // Only override a token once its dial moves, so the responsive defaults
    // (17px on phones, 20px on desktop) stay in charge otherwise.
    const set = (name: string, value: number, def: number, unit: string) =>
      value === def ? root.style.removeProperty(name) : root.style.setProperty(name, `${value}${unit}`);
    set("--text-base", values.bodySize, 1.25, "rem");
    set("--leading", values.leading, 1.3, "");
    set("--tracking", values.tracking, 0, "em");
  }, [font, stored, values.scope, values.bodySize, values.leading, values.tracking]);

  return (
    <>
      <FontPicker value={font} onChange={setFont} />
      <DialRoot position="bottom-right" />
    </>
  );
}
