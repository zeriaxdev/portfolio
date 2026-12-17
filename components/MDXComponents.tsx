"use client";

import React, { useRef, useState } from "react";
import { IconCheck, IconCopy } from "@pierre/icons";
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
  "data-box"?: string; "data-raw"?: string;
  "data-title"?: string; "data-diff"?: string; "data-add"?: string; "data-del"?: string; "data-unchanged"?: string;
};

/** Fenced code in the panel. ```ts title="next.config.ts" names it; ```diff shows +/− columns. */
/** ```quote / ```definition / ```prompt blocks, written as code so Esqia can edit them.
    quote: the text, then a last line "— Who · Where".
    definition: "word /ipa/", then one meaning per line.
    prompt: the text. */
function CodeBox({ kind, raw }: { kind: string; raw: string }) {
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  if (kind === "definition") {
    const [head = "", ...senses] = lines;
    const m = /^(.*?)\s*(\/.*\/)?$/.exec(head);
    return <Definition word={m?.[1] ?? head} ipa={m?.[2]} senses={senses.map((s) => s.replace(/^(\d+[.)]|[-–•])\s*/, ""))} />;
  }
  if (kind === "quote") {
    const last = lines.at(-1) ?? "";
    const dash = /^(—|–|-{1,2}|~)\s*/;
    const credit = lines.length > 1 && dash.test(last) ? last.replace(dash, "") : "";
    const body = (credit ? lines.slice(0, -1) : lines).join(" ");
    const [by, ...rest] = credit.split(/\s+[·*|]\s+|,\s+/);
    return <Quote by={by} source={rest.join(", ") || undefined}>{body}</Quote>;
  }
  return <Prompt>{lines.join("\n")}</Prompt>;
}

export function Pre({ children, ...props }: PreProps) {
  if (props["data-box"]) return <CodeBox kind={props["data-box"]} raw={props["data-raw"] ?? ""} />;
  return <CodePre {...props}>{children}</CodePre>;
}

function CodePre({ children, ...props }: PreProps) {
  const ref = useRef<HTMLPreElement>(null);
  const { copied, copy } = useCopy();
  // The <code> element; tools like Esqia can add text nodes beside it in dev.
  const parts = React.Children.toArray(children);
  const code = parts.find(React.isValidElement) as React.ReactElement<{ className?: string }> | undefined;
  if (process.env.NODE_ENV === "development" && parts.length > 1) console.warn("Pre: extra children", parts.map((p) => (React.isValidElement(p) ? p.type : JSON.stringify(p))));
  const lang = /language-([\w-]+)/.exec(code?.props.className ?? "")?.[1] ?? "";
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
      actions={<button type="button" className="code-copy" onClick={() => copy(text())} aria-label={copied ? "Copied" : "Copy code"}>{copied ? <IconCheck size={14} /> : <IconCopy size={14} />}</button>}
    >
      <pre ref={ref} className="code-body" {...(diff ? { "data-diff": "" } : {})}>{children}</pre>
    </CodeFrame>
  );
}

export function Table({ children, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="box">
      <div className="box-frame" style={{ padding: 0, overflowX: "auto" }}>
        <table {...props}>{children}</table>
      </div>
    </div>
  );
}

/** Turns "![alt](src)\n*caption*" into a figure with a caption. */
export function P({ children, ...props }: React.ComponentProps<"p">) {
  const arr = React.Children.toArray(children);
  // "The quote." — Who · Where  → a quote box. A plain paragraph, so Esqia can edit it.
  if (arr.every((c) => typeof c === "string")) {
    const q = /^\s*[“"]([\s\S]+)[”"]\s*(?:—|–|-{1,2})\s*([\s\S]+?)\s*$/.exec(arr.join(""));
    if (q) {
      const [by, ...rest] = q[2].split(/\s+[·*|]\s+|,\s+/);
      return <Quote by={by} source={rest.join(", ") || undefined}>{q[1]}</Quote>;
    }
  }
  const img = arr.find((c) => React.isValidElement(c) && c.type === "img");
  if (!img) return <p {...props}>{children}</p>;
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

/** A dictionary entry, set in serif: <Definition word="com·mod·i·ty" ipa="/kəˈmɒdɪti/" senses={["…"]} /> */
export function Definition({ word, ipa, senses }: { word: string; ipa?: string; senses: string[] }) {
  return (
    <div className="box definition serif">
      <div className="box-frame"><span className="word">{word}</span>{ipa && <span className="ipa">{ipa}</span>}</div>
      <div className="box-frame"><ol>{senses.map((s) => <li key={s}>{s}</li>)}</ol></div>
    </div>
  );
}

/** A pull quote: <Quote by="Jony Ive" source="As Little Design as Possible">…</Quote> */
export function Quote({ children, by, source }: { children: React.ReactNode; by: string; source?: string }) {
  return (
    <figure className="box quote">
      <div className="box-frame"><blockquote className="serif">{children}</blockquote></div>
      <figcaption className="box-foot"><span><span className="by">{by}</span>{source && <> · {source}</>}</span></figcaption>
    </figure>
  );
}

/** A prompt or snippet the reader can copy: <Prompt>text</Prompt> */
export function Prompt({ children, label = "Copy prompt" }: { children: React.ReactNode; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { copied, copy } = useCopy();
  return (
    <div className="box prompt">
      <div ref={ref} className="box-frame">{children}</div>
      <div className="box-foot">
        <span>Prompt</span>
        <button type="button" className="box-btn" onClick={() => copy(ref.current?.innerText)}><IconCopy size={14} />{copied ? "Copied" : label}</button>
      </div>
    </div>
  );
}

/** A frame for live components: <Demo caption="…"><Rows … /></Demo> */
export function Demo({ children, caption }: { children: React.ReactNode; caption?: string }) {
  return (
    <figure className="box demo">
      <div className="box-frame">{children}</div>
      {caption && <figcaption className="box-foot" style={{ justifyContent: "center" }}>{caption}</figcaption>}
    </figure>
  );
}

/** Real terminal output from lib/work: <Output name="mcmove" /> */
export function Output({ name }: { name: keyof typeof consoles }) {
  return <Console console={consoles[name]} />;
}
