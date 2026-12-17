/* Rehype plugin: GitHub-style notices.
     > [!NOTE]
     > Text
   becomes <aside data-notice="note">, which components/Notice.tsx renders
   (coloured rule, icon, title). Types: NOTE, TIP, IMPORTANT, WARNING, CAUTION. */


/** @typedef {{ type: string, tagName?: string, value?: string, properties?: Record<string, unknown>, children?: N[] }} N */

export default function rehypeNotices() {
  return (/** @type {N} */ tree) => {
    const walk = (/** @type {N} */ node) => {
      node.children?.forEach(walk);
      if (node.tagName !== "blockquote") return;
      const p = node.children?.find((c) => c.tagName === "p");
      const first = p?.children?.[0];
      const m = first?.type === "text" ? /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(first.value ?? "") : null;
      if (!m || !p || !first) return;
      first.value = (first.value ?? "").slice(m[0].length);
      if (!first.value.trim() && p.children?.[1]?.tagName === "br") p.children.splice(0, 2);
      node.tagName = "aside";
      node.properties = { "data-notice": m[1].toLowerCase() };
    };
    walk(tree);
  };
}
