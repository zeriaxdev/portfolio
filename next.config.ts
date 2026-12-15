import type { NextConfig } from "next";
import { withDialKit } from "dialkit/next";

const nextConfig: NextConfig = {
  output: "standalone",
};

export default withDialKit(nextConfig);
