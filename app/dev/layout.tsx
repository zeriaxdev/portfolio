import { notFound } from "next/navigation";

// Specimen page for local work only.
export default function DevLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
