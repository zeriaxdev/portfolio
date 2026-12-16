import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Rows from "@/components/Rows";
import { contact } from "@/lib/work";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ways to reach zeriax: email, LinkedIn, GitHub, Bluesky, Mastodon, Matrix and more.",
};

export default function Contact() {
  return (
    <>
      <PageHead title="Contact" lede="Email is best." />
      <Rows variant="contact" items={contact.map((c) => ({ name: c.label, note: c.handle, href: c.href, rel: c.rel }))} />
    </>
  );
}
