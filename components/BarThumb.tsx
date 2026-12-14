import { thumbWidths } from "@/lib/bars";

const COLS = 24;
const ROWS = 6;

/** A small static bar field seeded by the project slug: the same system as the hero, no image asset needed. */
export default function BarThumb({ slug }: { slug: string }) {
  const widths = thumbWidths(slug, COLS, ROWS);
  return (
    <svg className="bar-thumb" viewBox={`0 0 ${COLS} ${ROWS * 2}`} aria-hidden="true" focusable="false">
      {widths.map((f, i) =>
        f > 0 ? (
          <rect key={i} x={(i % COLS) + (1 - f) / 2} y={Math.floor(i / COLS) * 2} width={f} height={1.7} />
        ) : null,
      )}
    </svg>
  );
}
