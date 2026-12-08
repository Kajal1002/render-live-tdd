import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pdf-parse', 'pdfjs-dist', 'sharp', '@napi-rs/canvas'],
  turbopack: {},
};

export default nextConfig;
