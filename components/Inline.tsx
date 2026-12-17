import BrandLink from "@/components/BrandLink";

/** Project text with the two bits of Markdown it needs: [links](url), which get
    their site's logo through BrandLink, and `code`. */
export default function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => {
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
        if (link) return <BrandLink key={i} href={link[2]}>{link[1]}</BrandLink>;
        if (/^`[^`]+`$/.test(p)) return <code key={i} className="t-code">{p.slice(1, -1)}</code>;
        return p;
      })}
    </>
  );
}
