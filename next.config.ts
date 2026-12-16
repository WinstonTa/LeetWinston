import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Filtered views shared before the list moved to /solutions. The query is passed through.
  async redirects() {
    return ['q', 'difficulty', 'topic', 'pattern', 'lang', 'day', 'reasoning', 'view'].map((key) => ({
      source: '/',
      has: [{ type: 'query' as const, key }],
      destination: '/solutions',
      permanent: false,
    }));
  },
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
