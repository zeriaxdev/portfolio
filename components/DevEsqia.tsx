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

function useEsqiaStyles() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const apply = () => {
      const root = document.querySelector("esqia-ui")?.shadowRoot;
      if (!root || root.getElementById("zeriax-esqia")) return !!root;
      const style = document.createElement("style");
      style.id = "zeriax-esqia";
      style.textContent = MENU_CSS;
      root.append(style);
      return true;
    };
    if (apply()) return;
    const mo = new MutationObserver(() => { if (apply()) mo.disconnect(); });
    mo.observe(document.body, { childList: true });
    return () => mo.disconnect();
  }, []);
}

export default function DevEsqia() {
  useEsqiaStyles();
  return <Esqia />;
}
