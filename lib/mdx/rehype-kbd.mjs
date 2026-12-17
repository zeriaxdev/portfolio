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
    };
    walk(tree);
  };
}
