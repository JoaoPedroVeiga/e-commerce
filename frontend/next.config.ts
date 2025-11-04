import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Desabilita Turbopack explicitamente
  experimental: {
    turbo: undefined
  }
};

export default nextConfig;