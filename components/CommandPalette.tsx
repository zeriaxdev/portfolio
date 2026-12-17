"use client";

import { Dialog } from "@base-ui-components/react/dialog";
import {
  IconApp, IconBolt, IconBox, IconCheck, IconCopy, IconExtensions, IconFileText, IconFolder, IconHome, IconMoon, IconPencil,
  IconSearch, IconServer, IconSun, IconTerminal, IconWrench,
} from "@pierre/icons";
import { useRouter } from "next/navigation";
import { isValidElement, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { ContactMark } from "@/components/Marks";
import { contact, listed, projectHref } from "@/lib/work";

type Icon = ComponentType<{ size?: string | number }>;
type Action = { group: string; label: string; hint?: string; icon: Icon | ReactNode; keep?: boolean; run: () => void };

/** A glyph per kind of project, so the Work group scans. */
const KIND_ICON: Record<string, Icon> = {
  API: IconServer, Bot: IconBolt, CLI: IconTerminal, Dotfiles: IconWrench, Extension: IconExtensions,
  Mod: IconBox, Tooling: IconWrench, macOS: IconApp, Work: IconFolder,
};

function renderIcon(icon: Action["icon"]) {
  if (isValidElement(icon)) return icon;
  const I = icon as Icon;
  return <I size="1em" />;
}

/** ⌘K. Pages, a few actions, every project, and the contact links. */
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const actions = useMemo<Action[]>(() => {
    const go = (href: string) => () => {
      if (href.startsWith("/")) router.push(href);
      else window.open(href, "_blank", "noopener,noreferrer");
    };
    const dark = resolvedTheme === "dark";
    return [
      { group: "Pages", label: "Home", icon: IconHome, run: go("/") },
      { group: "Pages", label: "Work", icon: IconFolder, run: go("/portfolio") },
      ...(process.env.NODE_ENV === "development" ? [{ group: "Pages", label: "Writing", icon: IconPencil, run: go("/blog") }] : []),
      { group: "Pages", label: "CV", icon: IconFileText, run: go("/cv") },
      { group: "Actions", label: dark ? "Light mode" : "Dark mode", icon: dark ? IconSun : IconMoon, run: () => setTheme(dark ? "light" : "dark") },
      {
        group: "Actions", label: "Copy email", hint: "contact@zeriax.com", icon: IconCopy, keep: true,
        run: () => {
          navigator.clipboard?.writeText("contact@zeriax.com");
          setCopied(true);
          setTimeout(() => setOpen(false), 700);
        },
      },
      ...listed.map((p) => ({
        group: "Work", label: p.name, hint: p.note, run: go(projectHref(p) ?? "/portfolio"),
        icon: p.logo
          ? <span className="palette-logo">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.logo.light} alt="" className="only-light" />{/* eslint-disable-next-line @next/next/no-img-element */}<img src={p.logo.dark} alt="" className="only-dark" /></span>
          : KIND_ICON[p.kind] ?? IconFolder,
      })),
      ...contact.filter((c) => c.icon !== "email").map((c) => ({
        group: "Elsewhere", label: c.label, hint: c.handle, icon: <ContactMark icon={c.icon} label="" />, run: go(c.href),
      })),
    ];
  }, [router, resolvedTheme, setTheme]);

  const results = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return actions;
    return actions.filter((a) => {
      const hay = `${a.label} ${a.hint ?? ""} ${a.group}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [actions, query]);

  // Opening starts fresh; done here rather than in an effect on `open`.
  const show = (next: boolean) => {
    if (next) {
      setQuery("");
      setActive(0);
      setCopied(false);
    }
    setOpen(next);
  };

  // ⌘K / ctrl+K toggles. Base UI's Dialog owns focus and Escape from there.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        show(!open);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  // Keep the active row in view while arrowing.
  useEffect(() => {
    list.current?.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const commit = (i: number) => {
    const action = results[i];
    if (!action) return;
    if (!action.keep) setOpen(false);
    action.run();
  };

  return (
    <Dialog.Root open={open} onOpenChange={show}>
      <Dialog.Portal>
        <Dialog.Backdrop className="palette-backdrop" />
        <Dialog.Popup
          className="palette"
          aria-label="Command palette"
          onKeyDown={(e) => {
            const n = Math.max(results.length, 1);
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % n); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i - 1 + n) % n); }
            else if (e.key === "Enter") { e.preventDefault(); commit(active); }
          }}
        >
          <label className="palette-search">
            <IconSearch size="1em" />
            {/* Not a login field: tell password managers to stay out. */}
            <input
              autoFocus
              type="text"
              name="palette-query"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              data-1p-ignore
              data-lpignore="true"
              data-bwignore
              data-form-type="other"
              className="palette-input"
              placeholder="Search pages, work, links…"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0); }}
              aria-label="Search"
            />
            <kbd className="palette-esc">esc</kbd>
          </label>
          <ul className="palette-list" ref={list}>
            {results.map((a, i) => (
              <li key={`${a.group}-${a.label}`}>
                {(i === 0 || results[i - 1].group !== a.group) && <div className="palette-group">{a.group}</div>}
                <button
                  type="button"
                  className={i === active ? "palette-item is-active" : "palette-item"}
                  onMouseMove={() => setActive(i)}
                  onClick={() => commit(i)}
                >
                  <span className="palette-icon">{a.label === "Copy email" && copied ? <IconCheck size="1em" /> : renderIcon(a.icon)}</span>
                  <span className="palette-label">{a.label === "Copy email" && copied ? "Copied" : a.label}</span>
                  {a.hint && <span className="palette-hint">{a.hint}</span>}
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="palette-empty">Nothing for “{query}”.</li>}
          </ul>
          <div className="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>⌘</kbd><kbd>K</kbd> toggle</span></div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
