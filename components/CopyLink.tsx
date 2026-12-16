"use client";

import { useState } from "react";

export default function CopyLink() {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="post-btn"
      onClick={async () => {
        await navigator.clipboard.writeText(location.href);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? "Copied" : "Copy link"}
    </button>
  );
}
