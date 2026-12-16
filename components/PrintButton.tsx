"use client";

export default function PrintButton() {
  return (
    <button type="button" className="post-btn" onClick={() => window.print()}>
      Save as PDF
    </button>
  );
}
