"use client";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import ScrambledText from "@/components/other/ScrambledText";

export default function NotFound() {
  return (
    <section className="span-all">
      <PageHead
        label="404 / Not found"
        seed="not-found"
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
        <div className="actions">
          <Link href="/" className="quiet-btn">Back home</Link>
        </div>
      </PageHead>
    </section>
  );
}
