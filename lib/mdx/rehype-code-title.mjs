/* Rehype plugin: ```ts title="next.config.ts" → data-title on the <pre>,
   read by Pre for the panel header. */

/** @typedef {{ tagName?: string, properties?: Record<string, unknown>, data?: { meta?: string }, children?: N[] }} N */

export default function rehypeCodeTitle() {
  return (/** @type {N} */ tree) => {
    const walk = (/** @type {N} */ node) => {
      const title = node.tagName === "pre" ? node.children?.[0]?.data?.meta?.match(/title="([^"]+)"/)?.[1] : undefined;
      if (title) node.properties = { ...node.properties, "data-title": title };
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
