"use client";

import { useRef, useState } from "react";
import { Console } from "@/components/work/parts";
import type { Project } from "@/lib/projects";

type Walkthrough = NonNullable<Project["walkthrough"]>;

/** Stages on one side, a diagram on the other; the current stage's lines light
    up. Click a stage, or use the arrow keys once one is focused. */
export default function StepThrough({ walkthrough: w }: { walkthrough: Walkthrough }) {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const step = w.steps[i];
  const go = (n: number) => {
    const next = (n + w.steps.length) % w.steps.length;
    setI(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="steps">
      <ol className="steps-list" role="tablist" aria-label={w.title}>
        {w.steps.map((s, n) => (
          <li key={s.title}>
            <button
              ref={(el) => { tabs.current[n] = el; }}
              type="button" role="tab" id={`step-${n}`} aria-selected={n === i} aria-controls="step-panel" tabIndex={n === i ? 0 : -1}
              className="steps-tab"
              onClick={() => setI(n)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); go(n + 1); }
                if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); go(n - 1); }
              }}
            >
              <span className="steps-n">{String(n + 1).padStart(2, "0")}</span>
              <span className="steps-title">{s.title}</span>
            </button>
            {n === i && <p className="steps-text">{s.text}</p>}
          </li>
        ))}
      </ol>
      <div className="steps-visual" id="step-panel" role="tabpanel" aria-labelledby={`step-${i}`}>
        <Console console={{ label: w.diagram.label, lines: w.diagram.lines.map((l) => [[l]]), hl: step.lines }} />
        {step.stat && (
          <p className="steps-stat" key={i}>
            <span className="steps-stat-value">{step.stat.value}</span>
            <span className="steps-stat-label">{step.stat.label}</span>
          </p>
        )}
        <div className="steps-nav">
          <button type="button" onClick={() => go(i - 1)} aria-label="Previous stage">←</button>
          <span className="tabular">{i + 1} / {w.steps.length}</span>
          <button type="button" onClick={() => go(i + 1)} aria-label="Next stage">→</button>
        </div>
      </div>
    </div>
  );
}
