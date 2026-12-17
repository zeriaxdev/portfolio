/* Rehype plugin, runs first on code blocks:
   - ```ts title="next.config.ts" → data-title on the <pre>, for the panel header.
   - ```quote, ```definition, ```prompt → data-box and the raw text, so Pre
     renders the box instead of code. Written as code blocks because Esqia can
     edit code blocks on the page but not components. */

const BOXES = new Set(["quote", "definition", "prompt"]);
const text = (/** @type {any} */ n) => (n.type === "text" ? n.value ?? "" : (n.children ?? []).map(text).join(""));

/** @typedef {{ tagName?: string, properties?: Record<string, unknown>, data?: { meta?: string }, children?: N[] }} N */

export default function rehypeCodeTitle() {
  return (/** @type {N} */ tree) => {
    const walk = (/** @type {N} */ node) => {
      const code = node.tagName === "pre" ? node.children?.[0] : undefined;
      const title = code?.data?.meta?.match(/title="([^"]+)"/)?.[1];
      if (title) node.properties = { ...node.properties, "data-title": title };
      const lang = /** @type {string[]} */ (code?.properties?.className ?? []).find((c) => c.startsWith("language-"))?.slice(9);
      if (code && lang && BOXES.has(lang)) node.properties = { ...node.properties, "data-box": lang, "data-raw": text(code).replace(/\n$/, "") };
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
