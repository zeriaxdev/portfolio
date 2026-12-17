/* Rehype plugin: inline code `kbd:⌘ K` becomes key caps, the same markup as
   <Kbd keys="⌘ K" />. Inline code is plain markdown, so Esqia can edit it on
   the page; a <Kbd /> component is a locked chip there. */

/** @typedef {{ type: string, tagName?: string, value?: string, properties?: Record<string, unknown>, children?: N[] }} N */

const text = (/** @type {N} */ n) => (n.type === "text" ? n.value ?? "" : (n.children ?? []).map(text).join(""));

export default function rehypeKbd() {
  return (/** @type {N} */ tree) => {
    const walk = (/** @type {N} */ node) => {
      if (node.tagName === "pre") return; // code blocks stay code
      node.children = node.children?.flatMap((child) => {
        const m = child.tagName === "code" ? /^kbd:\s*(.+)$/.exec(text(child)) : null;
        if (!m) return [child];
        return m[1].trim().split(/\s+/).map((k) => ({
          type: "element", tagName: "kbd", properties: { className: ["kbd"] }, children: [{ type: "text", value: k }],
        }));
      });
      node.children?.forEach(walk);
      // A bullet list where every item ends in keys is a shortcuts list:
      //   - Open the menu `kbd:⌘ K`
      if (node.tagName === "ul") {
        const items = (node.children ?? []).filter((c) => c.tagName === "li");
        if (items.length && items.every((li) => li.children?.some((c) => c.tagName === "kbd"))) {
          node.properties = { ...node.properties, className: ["shortcuts"] };
          for (const li of items) {
            const keys = (li.children ?? []).filter((c) => c.tagName === "kbd");
            const label = (li.children ?? []).filter((c) => c.tagName !== "kbd");
            const last = label.at(-1);
            if (last?.type === "text") last.value = (last.value ?? "").trimEnd();
            li.children = [...label, { type: "element", tagName: "span", properties: { className: ["keys"] }, children: keys }];
          }
        }
      }
    };
    walk(tree);
  };
}
