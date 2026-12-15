"use client";

import { useEffect } from "react";
import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";

type FontChoice = "inter" | "sohne" | "suisse" | "system" | "custom";
type FontScope = "site" | "headings" | "body";

const FONT_STACKS: Record<Exclude<FontChoice, "custom">, string> = {
  inter:
    '"Inter Arrows", var(--font-inter-tight), ui-sans-serif, system-ui, sans-serif',
  sohne:
    '"Inter Arrows", "Sohne Trial", var(--font-inter-tight), ui-sans-serif, system-ui, sans-serif',
  suisse:
    `"Inter Arrows", "Suisse Int'l", "Suisse Int'l Trial", var(--font-inter-tight), ui-sans-serif, system-ui, sans-serif`,
  system:
    '"Inter Arrows", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

const STORAGE_KEY = "zeriax:design-tweaks";

type Stored = {
  font?: FontChoice;
  customFont?: string;
  scope?: FontScope;
  bodySize?: number;
  headingTracking?: number;
  stripeSeed?: number;
  stripeSpeed?: number;
  stripeHeight?: number;
};

function loadStored(): Stored {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") as Stored;
  } catch {
    return {};
  }
}

function saveStored(v: Stored) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
  } catch {}
}

function resolveStack(choice: FontChoice, customFont: string) {
  if (choice === "custom") {
    const name = customFont.trim();
    if (!name) return FONT_STACKS.inter;
    // Allow either a full stack or a single family name.
    const quoted = name.includes(",") ? name : `"${name.replace(/"/g, "")}", var(--font-inter-tight), ui-sans-serif, system-ui, sans-serif`;
    return `"Inter Arrows", ${quoted}`;
  }
  return FONT_STACKS[choice];
}

function applyFont(choice: FontChoice, customFont: string, scope: FontScope) {
  const root = document.documentElement;
  const stack = resolveStack(choice, customFont);
  root.dataset.font = choice;
  root.dataset.fontScope = scope;
  // Reset first.
  root.style.removeProperty("--font-sans-override");
  root.style.removeProperty("--font-heading-override");
  root.style.removeProperty("--font-body-override");
  if (scope === "site") {
    root.style.setProperty("--font-sans-override", stack);
  } else if (scope === "headings") {
    root.style.setProperty("--font-heading-override", stack);
  } else {
    root.style.setProperty("--font-body-override", stack);
  }
}

function applyType(bodySize: number, headingTracking: number) {
  const root = document.documentElement;
  root.style.setProperty("--text-base", `${bodySize}rem`);
  root.style.setProperty("--heading-tracking", `${headingTracking}em`);
}

export default function DesignTweaker() {
  const values = useDialKit(
    "Design",
    {
      font: {
        type: "select",
        options: ["inter", "sohne", "suisse", "system", "custom"] as FontChoice[],
        default: "inter" as FontChoice,
      },
      scope: {
        type: "select",
        options: ["site", "headings", "body"] as FontScope[],
        default: "site" as FontScope,
      },
      customFont: "Suisse Int'l",
      bodySize: [1, 0.875, 1.25, 0.01],
      headingTracking: [-0.03, -0.08, 0.02, 0.001],
      stripes: {
        seed: [11, 1, 99, 1],
        speed: [1, 0, 3, 0.05],
        height: [44, 20, 80, 1],
      },
    },
    { id: "zeriax-design", persist: true, defaultCollapsed: true }
  );

  useEffect(() => {
    const font = values.font as FontChoice;
    const scope = values.scope as FontScope;
    const customFont = values.customFont as string;
    applyFont(font, customFont, scope);
    applyType(values.bodySize as number, values.headingTracking as number);
    const root = document.documentElement;
    root.style.setProperty("--stripe-speed-scale", String(values.stripes.speed));
    root.style.setProperty("--field-height", `${values.stripes.height}svh`);
    root.dataset.stripeSeed = String(values.stripes.seed);
    saveStored({
      font,
      scope,
      customFont,
      bodySize: values.bodySize as number,
      headingTracking: values.headingTracking as number,
      stripeSeed: values.stripes.seed as number,
      stripeSpeed: values.stripes.speed as number,
      stripeHeight: values.stripes.height as number,
    });
    window.dispatchEvent(
      new CustomEvent("design-tweaks", {
        detail: { stripeSeed: values.stripes.seed, stripeSpeed: values.stripes.speed, stripeHeight: values.stripes.height },
      })
    );
  }, [values.font, values.scope, values.customFont, values.bodySize, values.headingTracking, values.stripes.seed, values.stripes.speed, values.stripes.height]);

  return <DialRoot position="bottom-right" />;
}
