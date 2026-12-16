"use client";

import React, { useRef, useState } from "react";
import CodeFrame from "@/components/CodeFrame";
import { Console } from "@/components/work/parts";
import { consoles } from "@/lib/work";

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async (text?: string | null) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return { copied, copy };
}

type PreProps = React.ComponentProps<"pre"> & {
  "data-title"?: string; "data-diff"?: string; "data-add"?: string; "data-del"?: string; "data-unchanged"?: string;
};

/** Fenced code in the panel. ```ts title="next.config.ts" names it; ```diff shows +/− columns. */
export function Pre({ children, ...props }: PreProps) {
  const ref = useRef<HTMLPreElement>(null);
  const { copied, copy } = useCopy();
  const code = React.Children.only(children) as React.ReactElement<{ className?: string }>;
  const lang = /language-([\w-]+)/.exec(code.props.className ?? "")?.[1] ?? "";
  const diff = props["data-diff"] != null;
  // Copy what the file looks like now: every line but the removed ones, without numbers.
  const text = () =>
    [...(ref.current?.querySelectorAll(".line:not(.del) .lc") ?? [])].map((l) => l.textContent).join("\n");
  return (
    <CodeFrame
      name={props["data-title"] ?? lang}
      lang={lang}
      add={diff ? Number(props["data-add"]) : undefined}
      del={diff ? Number(props["data-del"]) : undefined}
      unchanged={props["data-unchanged"] ? Number(props["data-unchanged"]) : undefined}
      actions={<button type="button" className="code-copy" onClick={() => copy(text())}>{copied ? "Copied" : "Copy"}</button>}
    >
      <pre ref={ref} className="code-body" {...(diff ? { "data-diff": "" } : {})}>{children}</pre>
    </CodeFrame>
  );
}

export function Table({ children, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="panel" style={{ overflowX: "auto" }}>
      <div className="panel-body" style={{ padding: 0 }}>
        <table {...props}>{children}</table>
      </div>
    </div>
  );
}

/** Turns "![alt](src)\n*caption*" into a figure with a caption. */
export function P({ children }: { children?: React.ReactNode }) {
  const arr = React.Children.toArray(children);
  const img = arr.find((c) => React.isValidElement(c) && c.type === "img");
  if (!img) return <p>{children}</p>;
  const caption = arr.find((c) => React.isValidElement(c) && c.type === "em") as React.ReactElement<{ children: React.ReactNode }> | undefined;
  return (
    <figure>
      {img}
      {caption && <figcaption>{caption.props.children}</figcaption>}
    </figure>
  );
}

/** <Kbd>⌘</Kbd> or <Kbd keys="⌘ ⌥ E" /> */
export function Kbd({ children, keys }: { children?: React.ReactNode; keys?: string }) {
  if (keys) return <>{keys.split(" ").map((k) => <kbd key={k} className="kbd">{k}</kbd>)}</>;
  return <kbd className="kbd">{children}</kbd>;
}

/** <Shortcuts items={[["Open the menu", "⌘ K"]]} /> */
export function Shortcuts({ items }: { items: [string, string][] }) {
  return (
    <ul className="shortcuts">
      {items.map(([label, keys]) => (
        <li key={label}>{label}<span className="keys"><Kbd keys={keys} /></span></li>
      ))}
    </ul>
  );
}

/** A dictionary entry: <Definition word="com·mod·i·ty" ipa="/kəˈmɒdɪti/" senses={["…"]} /> */
export function Definition({ word, ipa, senses }: { word: string; ipa?: string; senses: string[] }) {
  return (
    <div className="panel definition">
      <div className="panel-head">{word}{ipa && <span className="ipa">{ipa}</span>}</div>
      <div className="panel-body">
        <ol>{senses.map((s) => <li key={s}>{s}</li>)}</ol>
      </div>
    </div>
  );
}

/** A prompt or snippet the reader can copy: <Prompt>text</Prompt> */
export function Prompt({ children, label = "Copy prompt" }: { children: React.ReactNode; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { copied, copy } = useCopy();
  return (
    <div className="panel prompt">
      <div ref={ref} className="panel-body">{children}</div>
      <div className="panel-foot">
        <button type="button" className="post-btn" onClick={() => copy(ref.current?.innerText)}>{copied ? "Copied" : label}</button>
      </div>
    </div>
  );
}

/** A frame for live components: <Demo caption="…"><Rows … /></Demo> */
export function Demo({ children, caption }: { children: React.ReactNode; caption?: string }) {
  return (
    <figure className="panel demo">
      <div className="panel-body">{children}</div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** Real terminal output from lib/work: <Output name="mcmove" /> */
export function Output({ name }: { name: keyof typeof consoles }) {
  return <Console console={consoles[name]} />;
}
