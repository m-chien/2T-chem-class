import type { NextConfig } from "next";

const BACKEND_URL = (
  process.env.BACKEND_URL || "http://localhost:4000"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
