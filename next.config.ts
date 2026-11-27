import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";

// Every public/**/x.webp that sits next to an x.png/x.jpg: browsers that send
// "Accept: image/webp" get the (much smaller) webp at the original URL, so no
// code or DB path changes. Others keep getting the original file.
function webpTwins(dir = "public"): { from: string; to: string }[] {
  const out: { from: string; to: string }[] = [];
  const walk = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".webp")) {
        const base = p.slice(0, -5);
        const orig = [".png", ".jpg", ".jpeg"].map((x) => base + x).find((x) => fs.existsSync(x));
        if (orig) out.push({ from: "/" + path.relative("public", orig).split(path.sep).join("/"), to: "/" + path.relative("public", p).split(path.sep).join("/") });
      }
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  return out;
}
const twins = webpTwins();

const nextConfig: NextConfig = {
  // beforeFiles: must run before Next serves the original file from /public
  async rewrites() {
    return {
      beforeFiles: twins.map(({ from, to }) => ({
        source: from,
        has: [{ type: "header" as const, key: "accept", value: ".*image/webp.*" }],
        destination: to,
      })),
      afterFiles: [],
      fallback: [],
    };
  },

  images: {
    unoptimized: true,
  },

  typescript: {
    // !! WARN !!
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    ignoreBuildErrors: true,
  },

  // Externalize heavy packages to reduce serverless bundle size
  serverExternalPackages: ['sequelize', 'mysql2', 'bcrypt', 'xlsx', 'jspdf', 'sharp'],

  // Enable compression
  compress: true,

  // Reduce build output
  productionBrowserSourceMaps: false,

  // Optimize for Netlify - pre-render static pages
  output: 'standalone',

  // Headers for caching static assets
  async headers() {
    return [
      // Same URL can answer with png or webp depending on Accept: keep caches apart
      ...twins.map(({ from }) => ({
        source: from,
        headers: [{ key: "Vary", value: "Accept" }],
      })),
      {
        source: '/:all*(svg|jpg|jpeg|png|gif|ico|webp)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:all*(js|css)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // no-store for everything except public read-only endpoints,
        // which set their own s-maxage Cache-Control in their route handlers.
        source: '/api/:path((?!products(?:/|$)|page-content(?:/|$)|pages/|dashboard/services$).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, must-revalidate',
          },
        ],
      },
    ];
  },

  // Empty turbopack config to allow build with webpack fallback
  turbopack: {},
};

export default nextConfig;
