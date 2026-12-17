import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Rows from "@/components/Rows";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <PageHead title="Page not found" lede="Nothing here. It may have moved, or it never existed." />
      <section className="section" aria-label="Pages">
        <Rows
          items={[
            { name: "Home", note: "Who I am, work, contact", href: "/" },
            { name: "Work", note: "Projects and experience", href: "/portfolio" },
            { name: "CV", note: "One page, printable", href: "/cv" },
          ]}
        />
      </section>
    </>
  );
}
