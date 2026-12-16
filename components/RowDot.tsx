"use client";

import { useEffect } from "react";

/** Moves each list's dot (a `.row-dot` inside `.rows`) to the hovered or focused row.
 *  JS only sets `--y` and `.on`; the motion is CSS, copied from a90.com. */
export default function RowDot() {
  useEffect(() => {
    const off = (except?: Element) =>
      document.querySelectorAll(".rows.on").forEach((l) => l !== except && l.classList.remove("on"));

    const show = (row: Element) => {
      const list = row.closest(".rows");
      const dot = list?.querySelector<HTMLElement>(":scope > .row-dot");
      const base = row.querySelector(".row-base");
      if (!list || !dot || !base) return;
      const fs = parseFloat(getComputedStyle(list).fontSize);
      // 0.34em above the baseline: between x-height and cap height, as on a90.
      const y = base.getBoundingClientRect().top - list.getBoundingClientRect().top - 0.34 * fs;
      if (!list.classList.contains("on")) {
        // Entering a list: put the dot in place without sliding, then let it grow in.
        dot.style.transition = "none";
        dot.style.setProperty("--y", `${y}px`);
        void dot.offsetWidth;
        dot.style.transition = "";
      } else {
        dot.style.setProperty("--y", `${y}px`);
      }
      off(list);
      list.classList.add("on");
    };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const row = (e.target as Element).closest?.("a.row");
      if (row) show(row);
      else off();
    };
    const onFocus = (e: FocusEvent) => {
      const row = (e.target as Element).closest?.("a.row");
      if (row && (e.target as Element).matches(":focus-visible")) show(row);
      else off();
    };
    const onLeave = () => off();

    document.addEventListener("pointerover", onOver);
    document.addEventListener("focusin", onFocus);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onFocus);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
