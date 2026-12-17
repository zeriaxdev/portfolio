"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";

// Esqia (edit posts on the page, ⌘⌥E) is dev-only. The import sits behind the
// NODE_ENV check so production builds drop it entirely; a static import
// shipped ~34 KB to every page.
const Esqia =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("esqia").then((m) => m.Esqia), { ssr: false })
    : () => null;

/* Esqia draws its UI in <esqia-ui>'s (open) shadow root, out of reach of the
   site's CSS. These few rules make its "/" menu fit the site: one-line hints
   (snippet hints are their raw source), a thin scrollbar that follows the
   theme, a little more room. */
const MENU_CSS = `
  :host { color-scheme: light dark; }
  .menu { scrollbar-width: thin; scrollbar-color: color-mix(in srgb, currentColor 25%, transparent) transparent; }
  .menu button { gap: 1.25em; min-height: 2.25em; }
  .menu .hint { min-width: 0; max-width: 11em; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
`;

// Esqia hints a snippet with its first 22 characters of source ("```ts // example.…").
// Short syntax hints read better; keyed by the snippet names in next.config.ts.
const HINTS: Record<string, string> = {
  File: "```ts",
  Shell: "```bash",
  Diff: "```diff",
  Quote: "“…” — who",
  Definition: "```definition",
  Prompt: "```prompt",
  Shortcuts: "kbd:⌘ K",
  Output: "<Output>",
  Demo: "<Demo>",
};

function relabel(root: ShadowRoot) {
  for (const hint of root.querySelectorAll<HTMLElement>(".menu .hint")) {
    const label = hint.parentElement?.textContent?.replace(hint.textContent ?? "", "").trim() ?? "";
    const want = HINTS[label];
    if (want && hint.textContent !== want) hint.textContent = want;
  }
}

function useEsqiaStyles() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    let menuMo: MutationObserver | undefined;
    const apply = () => {
      const root = document.querySelector("esqia-ui")?.shadowRoot;
      if (!root) return false;
      const style = document.createElement("style");
      style.id = "zeriax-esqia";
      style.textContent = MENU_CSS;
      root.append(style);
      // ponytail: rewrites hint text after Esqia renders; drop if Esqia gains a hint option.
      menuMo = new MutationObserver(() => relabel(root));
      menuMo.observe(root, { childList: true, subtree: true });
      return true;
    };
    if (apply()) return () => menuMo?.disconnect();
    const mo = new MutationObserver(() => { if (apply()) mo.disconnect(); });
    mo.observe(document.body, { childList: true });
    return () => { mo.disconnect(); menuMo?.disconnect(); };
  }, []);
}

export default function DevEsqia() {
  useEsqiaStyles();
  return <Esqia />;
}
