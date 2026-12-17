import { headers } from "next/headers";

/**
 * Editing (Esqia, new post, post settings) runs only in `next dev`, and only
 * for the Mac itself, the LAN and the tailnet. Tailscale Funnel puts the dev
 * server on the public internet and marks those requests with
 * `Tailscale-Funnel-Request`, so they get the read-only site.
 */
export async function canEdit() {
  if (process.env.NODE_ENV !== "development") return false;
  return !(await headers()).has("tailscale-funnel-request");
}
