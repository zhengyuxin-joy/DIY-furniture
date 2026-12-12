import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** Cloudflare Pages：纯静态托管，算料与 3D 均在浏览器端 */
  output: "export",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
