"use client";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import ScrambledText from "@/components/other/ScrambledText";

export default function NotFound() {
  return (
    <section>
      <PageHead
        title={
          <ScrambledText radius={30} duration={3} speed={0.5} scrambleChars=".:">
            page not found
          </ScrambledText>
        }
        lede={
          <ScrambledText radius={30} duration={3} speed={0.5} scrambleChars=".:">
            whatever you were looking for isn&apos;t here - it may have been deleted, moved, or never existed.
            while you&apos;re at it, you could also hover over this text.
          </ScrambledText>
        }
      >
        <p className="section-more"><Link href="/" className="t-link">Back home</Link></p>
      </PageHead>
    </section>
  );
}
