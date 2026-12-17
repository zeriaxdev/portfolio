"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** One line that fits its space: if the text is longer, the end fades out and,
    after a moment, the line glides to its end and back, slowly and forever. */
export default function Marquee({ children, className = "" }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const b = box.current, t = track.current;
    if (!b || !t) return;
    const measure = () => {
      const fade = parseFloat(getComputedStyle(b).fontSize) * 1.5;
      const over = t.scrollWidth - b.clientWidth;
      if (over <= 1) { delete b.dataset.overflow; return; }
      const distance = over + fade; // travel past the fade so the last letter is clear
      b.dataset.overflow = "";
      b.style.setProperty("--d", `${distance}px`);
      b.style.setProperty("--t", `${Math.max(4, distance / 24)}s`); // ~24px a second
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    return () => ro.disconnect();
  }, [children]);

  return (
    <span ref={box} className={`marquee ${className}`}>
      <span ref={track} className="marquee-track">{children}</span>
    </span>
  );
}
