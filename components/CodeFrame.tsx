import type { ReactNode } from "react";
/* File icons, done the way DollarDeploy does them (components/app/AppFileTree.tsx):
   Pierre's icons in a static sprite (public/file-icons, MIT, © The Pierre Computer
   Company), a light and a dark symbol per icon, picked by file name, then extension. */
const extensionIcons = new Map([
  ["conf", "minimal/file-text-duo"],
  ["css", "complete/lang-css-duo"],
  ["go", "standard/lang-go"],
  ["html", "standard/lang-html-duo"],
  ["js", "complete/lang-javascript-duo"],
  ["mjs", "complete/lang-javascript-duo"],
  ["json", "standard/braces"],
  ["jsx", "complete/react"],
  ["md", "standard/lang-markdown"],
  ["mdx", "standard/lang-markdown"],
  ["py", "standard/lang-python"],
  ["rs", "standard/lang-rust"],
  ["sh", "complete/bash-duo"],
  ["bash", "complete/bash-duo"],
  ["ts", "complete/lang-typescript-duo"],
  ["tsx", "complete/react"],
  ["txt", "minimal/file-text-duo"],
  ["yaml", "complete/yml"],
  ["yml", "complete/yml"],
]);

const filenameIcons = new Map([
  [".gitignore", "standard/git"],
  ["dockerfile", "complete/docker"],
  ["next.config.js", "complete/nextjs"],
  ["next.config.ts", "complete/nextjs"],
  ["package.json", "complete/npm"],
  ["package-lock.json", "complete/npm"],
]);

function FileIcon({ name, lang }: { name: string; lang?: string }) {
  const file = name.split("/").at(-1)?.toLowerCase() ?? "";
  const extension = file.match(/\.([^.]+)$/)?.[1] ?? lang ?? "";
  const icon = filenameIcons.get(file) ?? extensionIcons.get(extension) ?? "complete/file-duo";
  const symbol = `/file-icons/sprite.svg#${icon.replace("/", "-")}`;
  return (
    <svg aria-hidden className="code-icon" width={16} height={16} viewBox="0 0 16 16">
      <use href={`${symbol}-light`} className="only-light-use" />
      <use href={symbol} className="only-dark-use" />
    </svg>
  );
}

/** The panel from the Paper design: header (icon, name, +/− counts, actions) over a framed body. */
export default function CodeFrame({
  name, lang, add, del, unchanged, actions, children,
}: {
  name: string; lang?: string; add?: number; del?: number; unchanged?: number; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <figure className="code">
      <figcaption className="code-head">
        <FileIcon name={name} lang={lang} />
        <span className="code-name">{name}</span>
        {add != null && (
          <span className="code-stats tabular">
            <span className="add">+{add}</span>
            <span className="del">−{del}</span>
          </span>
        )}
        {actions}
      </figcaption>
      <div className="code-frame">
        {unchanged ? <div className="code-pill">{unchanged} unchanged lines</div> : null}
        {children}
      </div>
    </figure>
  );
}
