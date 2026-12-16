import type { NextConfig } from "next";
import { withDialKit } from "dialkit/next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Let the phone reach the dev server by the Mac's name (dev only).
  allowedDevOrigins: ["santaclara", "santaclara.local"],
};

export default withDialKit(nextConfig);
