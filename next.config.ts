import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "i.vimeocdn.com" },
      { protocol: "https", hostname: "vumbnail.com" }
    ]
  },
  // The project path has spaces and sits under the user's home. Pinning
  // the Turbopack root to this app folder silences the lockfile warning.
  turbopack: {
    root: path.resolve(__dirname)
  },
  experimental: {
    optimizePackageImports: ["lucide-react"]
  }
};

export default config;
