import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    // Only used for build commands (Vercel)
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
