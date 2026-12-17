"use client";

import dynamic from "next/dynamic";

// Esqia (edit posts on the page, ⌘⌥E) is dev-only. The import sits behind the
// NODE_ENV check so production builds drop it entirely; a static import
// shipped ~34 KB to every page.
const Esqia =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("esqia").then((m) => m.Esqia), { ssr: false })
    : () => null;

export default function DevEsqia() {
  return <Esqia />;
}
