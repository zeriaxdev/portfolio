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
  const [font, setFont] = useState("suisse");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("zeriax-font");
      if (saved) setFont(saved);
    } catch {}
  }, []);

  const values = useDialKit(
    "Design",
    {
      scope: {
        type: "select",
        options: ["site", "headings", "body"] as FontScope[],
        default: "site" as FontScope,
      },
      bodySize: [1.0625, 0.95, 1.5, 0.01],
      headingTracking: [-0.015, -0.06, 0.02, 0.001],
      leadSize: [1.25, 1, 2.2, 0.01],
    },
    { id: "zeriax-design-v4", persist: true, defaultCollapsed: true }
  );

  useEffect(() => {
    applyFont(font, values.scope as FontScope);
    try { localStorage.setItem("zeriax-font", font); } catch {}
    const root = document.documentElement;
    root.style.setProperty("--text-base", `${values.bodySize}rem`);
    root.style.setProperty("--heading-tracking", `${values.headingTracking}em`);
    root.style.setProperty("--text-lg", `${values.leadSize}rem`);
  }, [font, values.scope, values.bodySize, values.headingTracking, values.leadSize]);

  return (
    <>
      <FontPicker value={font} onChange={setFont} />
      <DialRoot position="bottom-right" />
    </>
  );
}
