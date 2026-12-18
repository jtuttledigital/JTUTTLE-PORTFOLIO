import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async rewrites() {
    return [{ source: "/field", destination: "/field.html" }];
  },
};

export default nextConfig;
