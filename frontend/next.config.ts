import type { NextConfig } from "next";

// Where the API lives, as seen from the Next.js server. Defaults to the
// docker-compose service name; production sets BACKEND_URL at build time
// (rewrites are baked into the build output).
const BACKEND_URL = process.env.BACKEND_URL ?? "http://backend:3001";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the production Docker image
  output: "standalone",
  experimental: {
    // Default proxy/rewrite body limit is 10MB — too small for GLB models.
    // Backend allows up to 100MB models, so raise to 110MB.
    proxyClientMaxBodySize: 110 * 1024 * 1024,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${BACKEND_URL}/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${BACKEND_URL}/uploads/:path*`,
      },
    ];
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
      },
    ],
  },
};

export default nextConfig;
