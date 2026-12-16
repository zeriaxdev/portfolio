"use client";

import { useEffect, useState } from "react";

const fmt = () => new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/Helsinki", hour: "2-digit", minute: "2-digit" });

/** Local time in Helsinki, ticking. Empty on the server so it never hydrates stale. */
export default function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => setT(fmt());
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return <time className="clock tabular">{t}</time>;
}
