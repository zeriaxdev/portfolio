/* Rehype plugin: split highlighted code into lines with number cells, and turn
   ```diff blocks into old/new/sign columns with +/− counts. Runs after
   rehype-highlight. Meta: start="12" first line number, unchanged="11" pill. */

/** @typedef {{ type: string, tagName?: string, value?: string, properties?: Record<string, unknown>, children?: N[], data?: { meta?: string } }} N */

/** Split nodes at newlines, cloning element wrappers so each line stays well-formed. */
/** @param {N[]} nodes @returns {N[][]} */
function split(nodes) {
  /** @type {N[][]} */
  const lines = [[]];
  const push = (/** @type {N} */ n) => lines[lines.length - 1].push(n);
  for (const n of nodes) {
    if (n.type === "text") {
      (n.value ?? "").split("\n").forEach((part, i) => {
        if (i > 0) lines.push([]);
        if (part) push({ type: "text", value: part });
      });
    } else if (n.type === "element") {
      split(n.children ?? []).forEach((inner, i) => {
        if (i > 0) lines.push([]);
        if (inner.length) push({ ...n, children: inner });
      });
    }
  }
  return lines;
}

/** @param {N[]} nodes @returns {string} */
const textOf = (nodes) => nodes.map((n) => (n.type === "text" ? n.value ?? "" : textOf(n.children ?? []))).join("");

/** Drop the first character of a line (the diff marker), wherever it sits. */
/** @param {N[]} nodes @returns {N[]} */
function dropFirst(nodes) {
  let done = false;
  const walk = (/** @type {N[]} */ list) =>
    list.map((n) => {
      if (done) return n;
      if (n.type === "text" && n.value) {
        done = true;
        return { ...n, value: n.value.slice(1) };
      }
      return n.children ? { ...n, children: walk(n.children) } : n;
    });
  return walk(nodes);
}

/** @returns {N} */
const cell = (/** @type {string} */ cls, /** @type {string} */ v) => ({
  type: "element",
  tagName: "span",
  properties: { className: [cls], ariaHidden: "true" },
  children: v ? [{ type: "text", value: v }] : [],
});

/** @param {N} pre @param {N} code */
function transform(pre, code) {
  const cls = (/** @type {string[]} */ (code.properties?.className ?? [])).join(" ");
  const diff = cls.includes("language-diff");
  const meta = code.data?.meta ?? "";
  const start = Number(/start="?(\d+)/.exec(meta)?.[1] ?? 1);
  const unchanged = /unchanged="?(\d+)/.exec(meta)?.[1];

  const lines = split(code.children ?? []);
  if (lines.length && textOf(lines[lines.length - 1]) === "") lines.pop();

  let oldN = start, newN = start, add = 0, del = 0;
  code.children = lines.map((raw) => {
    const t = textOf(raw);
    let line = raw, kind = "", /** @type {N[]} */ cells;
    if (diff) {
      if (t.startsWith("+")) {
        kind = "add"; add++; line = dropFirst(raw);
        cells = [cell("ln", ""), cell("ln", String(newN++)), cell("sg", "+")];
      } else if (t.startsWith("-")) {
        kind = "del"; del++; line = dropFirst(raw);
        cells = [cell("ln", String(oldN++)), cell("ln", ""), cell("sg", "-")];
      } else {
        if (t.startsWith(" ")) line = dropFirst(raw);
        cells = [cell("ln", String(oldN++)), cell("ln", String(newN++)), cell("sg", "")];
      }
    } else {
      cells = [cell("ln", String(newN++))];
    }
    return {
      type: "element",
      tagName: "span",
      properties: { className: kind ? ["line", kind] : ["line"] },
      children: [...cells, { type: "element", tagName: "span", properties: { className: ["lc"] }, children: line }],
    };
  });

  pre.properties = {
    ...pre.properties,
    ...(diff ? { "data-diff": "", "data-add": String(add), "data-del": String(del) } : {}),
    ...(unchanged ? { "data-unchanged": unchanged } : {}),
  };
}

export default function rehypeCodeLines() {
  return (/** @type {N} */ tree) => {
    const walk = (/** @type {N} */ node) => {
      if (node.tagName === "pre") {
        if (node.properties?.["data-box"] != null) return; // quote/definition/prompt boxes keep raw text
        const code = node.children?.find((c) => c.tagName === "code");
        if (code) transform(node, code);
        return;
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
