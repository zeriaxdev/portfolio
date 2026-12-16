import Link from "next/link";
import PageHead from "@/components/PageHead";

export default function NotFound() {
  return (
    <PageHead title="Page not found" lede="Nothing here. It may have moved, or it never existed.">
      <p className="section-more"><Link href="/" className="t-link">Back home</Link></p>
    </PageHead>
  );
}
