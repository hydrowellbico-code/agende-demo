import type { NextConfig } from "next";

// Static export for GitHub Pages (served under /agende-demo/).
const basePath = "/agende-demo";

const nextConfig: NextConfig = {
  devIndicators: false,
  output: "export",
  basePath,
  assetPrefix: basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
