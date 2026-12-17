"use client";

import { useEffect, useState } from "react";

const fmt = () => new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/Helsinki", hour: "2-digit", minute: "2-digit" });

/** "Helsinki" with its local time in a tooltip (hover, or tap/focus on touch).
    Time is empty on the server so it never hydrates stale. */
export default function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => setT(fmt());
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="t-hint tip-host" tabIndex={0} aria-label={t ? `Helsinki, ${t} local time` : "Helsinki"}>
      Helsinki
      <span className="tip" aria-hidden>
        <time className="tabular">{t}</time> here
      </span>
    </span>
  );
}
