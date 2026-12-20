import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This repo sits inside a workspace that has its own lockfile.
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
