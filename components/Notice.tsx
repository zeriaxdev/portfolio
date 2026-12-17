import { IconBulb, IconCiFailedOctagon, IconCiWarning, IconInfo, IconInfoFill } from "@pierre/icons";
import { Children, isValidElement, type ComponentProps, type ComponentType, type ReactNode } from "react";

export type NoticeType = "note" | "tip" | "important" | "warning" | "caution";
const TYPES: Record<NoticeType, { tone: string; label: string; Icon: ComponentType<{ size?: string | number }> }> = {
  note: { tone: "note", label: "Note", Icon: IconInfo },
  tip: { tone: "ok", label: "Tip", Icon: IconBulb },
  important: { tone: "new", label: "Important", Icon: IconInfoFill },
  warning: { tone: "warn", label: "Warning", Icon: IconCiWarning },
  caution: { tone: "bad", label: "Caution", Icon: IconCiFailedOctagon },
};

/** A notice like GitHub's: a coloured rule, a coloured title with its icon, plain text. */
export default function Notice({ type = "note", children }: { type?: NoticeType; children: ReactNode }) {
  const { tone, label, Icon } = TYPES[type] ?? TYPES.note;
  return (
    <aside className={`notice notice-${tone}`} role="note">
      <p className="notice-title"><Icon size="1em" />{label}</p>
      {children}
    </aside>
  );
}

/** Posts: > [!NOTE] becomes <aside data-notice="note"> (lib/mdx/rehype-notices.mjs), rendered here. */
const BY_TONE: Record<string, NoticeType> = { note: "note", ok: "tip", new: "important", warn: "warning", bad: "caution" };
export function NoticeAside({ children, className = "", ...props }: ComponentProps<"aside"> & { "data-notice"?: string }) {
  // data-notice from the plugin; or, from an older cached compile, a notice-<tone> class plus a title paragraph.
  const type = (props["data-notice"] as NoticeType | undefined) ?? BY_TONE[/notice-(\w+)/.exec(className)?.[1] ?? ""];
  if (!type || !(type in TYPES)) return <aside className={className || undefined} {...props}>{children}</aside>;
  const body = Children.toArray(children).filter((c) => !(isValidElement<{ className?: string }>(c) && c.props.className === "notice-title"));
  return <Notice type={type}>{body}</Notice>;
}

/** A status word in its palette colour: Playable, Partial, Experimental… */
export function Status({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={`status status-${tone}`}>{children}</span>;
}
