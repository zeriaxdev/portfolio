// Run with `npm test`. Hand-built HAST trees, no MDX compile needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import rehypeNotices from "./rehype-notices.mjs";
import rehypeCodeTitle from "./rehype-code-title.mjs";
import rehypeKbd from "./rehype-kbd.mjs";

const t = (value) => ({ type: "text", value });
const el = (tagName, children = [], properties = {}, extra = {}) => ({ type: "element", tagName, properties, children, ...extra });
const root = (...children) => ({ type: "root", children });
const run = (plugin, tree) => (plugin()(tree), tree);

test("notices: [!TIP] blockquote becomes an aside, marker removed", () => {
  const tree = run(rehypeNotices, root(el("blockquote", [el("p", [t("[!TIP] Use the menu.")])])));
  const aside = tree.children[0];
  assert.equal(aside.tagName, "aside");
  assert.equal(aside.properties["data-notice"], "tip");
  assert.equal(aside.children[0].children[0].value, "Use the menu.");
});

test("notices: plain blockquote stays a quote", () => {
  const tree = run(rehypeNotices, root(el("blockquote", [el("p", [t("Just a quote.")])])));
  assert.equal(tree.children[0].tagName, "blockquote");
});

const codeBlock = (value, lang = "ts", meta) =>
  el("pre", [el("code", [t(value)], { className: [`language-${lang}`] }, meta ? { data: { meta } } : {})]);

test("code-title: commented file name becomes the title and leaves the code", () => {
  const tree = run(rehypeCodeTitle, root(codeBlock("// next.config.ts\nexport default {};\n```\n")));
  const pre = tree.children[0];
  assert.equal(pre.properties["data-title"], "next.config.ts");
  assert.equal(pre.children[0].children[0].value, "export default {};\n");
});

test("code-title: title= meta wins, and a lone comment line is kept", () => {
  const tree = run(rehypeCodeTitle, root(codeBlock("// a.ts\n", "ts", 'title="b.ts"')));
  assert.equal(tree.children[0].properties["data-title"], "b.ts");
  assert.equal(tree.children[0].children[0].children[0].value, "// a.ts\n");
});

test("code-title: ```quote is marked as a box with its raw text", () => {
  const tree = run(rehypeCodeTitle, root(codeBlock("Hello.\n— Someone\n", "quote")));
  assert.equal(tree.children[0].properties["data-box"], "quote");
  assert.equal(tree.children[0].properties["data-raw"], "Hello.\n— Someone");
});

test("kbd: `kbd:⌘ K` becomes two key caps, a list of them becomes shortcuts", () => {
  const tree = run(rehypeKbd, root(el("ul", [el("li", [t("Open the menu "), el("code", [t("kbd:⌘ K")])])])));
  const ul = tree.children[0];
  assert.deepEqual(ul.properties.className, ["shortcuts"]);
  const keys = ul.children[0].children.at(-1).children.map((k) => k.children[0].value);
  assert.deepEqual(keys, ["⌘", "K"]);
  assert.equal(ul.children[0].children[0].value, "Open the menu");
});

test("kbd: code blocks are left alone", () => {
  const tree = run(rehypeKbd, root(el("pre", [el("code", [t("kbd:⌘ K")])])));
  assert.equal(tree.children[0].children[0].tagName, "code");
});
