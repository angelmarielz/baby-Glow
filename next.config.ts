import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Diary photo uploads (multipart) can exceed the default 1 MB body
    // limit; raise it so longer-form journaling works.
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
