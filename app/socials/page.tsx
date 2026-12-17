import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import PageHead from "@/components/PageHead";
import { ContactMark } from "@/components/Marks";
import Rows from "@/components/Rows";
import { contact } from "@/lib/work";

export const metadata: Metadata = pageMeta({
  title: "Contact",
  description: "Email, LinkedIn, GitHub, X and Bluesky for Egor Gaynutdinov (zeriax).",
  path: "/socials",
  image: "/socials/opengraph-image",
});

export default function Contact() {
  return (
    <>
      <PageHead title="Contact" lede="Email is best." />
      <Rows variant="contact" items={contact.map((c) => ({ name: c.label, mark: <ContactMark icon={c.icon} label="" />, note: c.handle, href: c.href }))} />
    </>
  );
}
