import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    turbo: {
      // desativa o overlay de desenvolvimento do Turbopack
      dev: {
        overlay: false,
      },
    },
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  output: "standalone",
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
