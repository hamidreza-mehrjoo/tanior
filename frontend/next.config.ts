import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Local customer sites are served on <slug>.localhost in development.
  allowedDevOrigins: ["*.localhost"],
};

export default nextConfig;
