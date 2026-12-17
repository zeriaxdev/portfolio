import type { MDXComponents } from "mdx/types";
import { Definition, Demo, Kbd, Output, P, Pre, Prompt, Quote, Shortcuts, Table } from "@/components/MDXComponents";
import BrandLink from "@/components/BrandLink";
import { NoticeAside } from "@/components/Notice";
import Rows from "@/components/Rows";

/** Components every .mdx post can use; @next/mdx reads this file by name. */
const components: MDXComponents = { a: BrandLink, aside: NoticeAside, pre: Pre, table: Table, p: P, Kbd, Shortcuts, Definition, Quote, Prompt, Demo, Output, Rows };

export function useMDXComponents(): MDXComponents {
  return components;
}
