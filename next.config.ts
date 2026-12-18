import type { NextConfig } from "next";

/** GitHub Pages 在 /仓库名/ 子路径；Cloudflare 根路径部署不设 GITHUB_PAGES */
const githubRepo = process.env.GITHUB_PAGES_REPOSITORY ?? "DIY-furniture";
const useGithubPagesBase =
  process.env.GITHUB_PAGES === "true" || process.env.GITHUB_PAGES === "1";

const nextConfig: NextConfig = {
  output: "export",
  basePath: useGithubPagesBase ? `/${githubRepo}` : undefined,
  assetPrefix: useGithubPagesBase ? `/${githubRepo}/` : undefined,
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
