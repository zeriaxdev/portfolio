/* Rehype plugin, runs first on code blocks:
   - ```ts title="next.config.ts" → data-title on the <pre>, for the panel header.
   - A first line that is only a commented file name (// next.config.ts,
     # build.py, <!-- index.html -->) becomes the title and is removed, so the
     name can be typed in Esqia's code editor, which can't edit the fence.
   - A last line that is only ``` (a fence typed inside the block) is dropped.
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
      let title = code?.data?.meta?.match(/title="([^"]+)"/)?.[1];
      const leaf = code?.children?.length === 1 && code.children[0].type === "text" ? code.children[0] : undefined;
      if (leaf?.value) {
        const lines = leaf.value.replace(/\n$/, "").split("\n");
        const named = /^\s*(?:\/\/|#|--|;|<!--|\/\*)\s*([\w@./-]+\.[A-Za-z0-9]+)\s*(?:-->|\*\/)?\s*$/.exec(lines[0] ?? "");
        if (named && lines.length > 1) { title ??= named[1]; lines.shift(); }
        while (lines.length > 1 && /^\s*```\s*$/.test(lines.at(-1) ?? "")) lines.pop();
        leaf.value = lines.join("\n") + "\n";
      }
      if (title) node.properties = { ...node.properties, "data-title": title };
      const lang = /** @type {string[]} */ (code?.properties?.className ?? []).find((c) => c.startsWith("language-"))?.slice(9);
      if (code && lang && BOXES.has(lang)) node.properties = { ...node.properties, "data-box": lang, "data-raw": text(code).replace(/\n$/, "") };
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
