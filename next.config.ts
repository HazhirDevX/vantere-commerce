import type { NextConfig } from "next";
const production = process.env.NODE_ENV === "production";
const policy = [
  "default-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "img-src 'self' data: blob:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'" + (production ? "" : " 'unsafe-eval'"),
  "connect-src 'self'" + (production ? "" : " ws: wss:"),
].join("; ");
const config: NextConfig = {
  poweredByHeader: false,
  pageExtensions: [
    ...(production ? [] : ["dev.tsx"]),
    "tsx",
    "ts",
    "jsx",
    "js",
  ],
  devIndicators: false,
  outputFileTracingIncludes: {
    "/cinematic-lab/media/**": [
      "./docs/cinematic/media/**/*.webp",
      "./docs/products/photography/**/*.webp",
    ],
    "/product-lab/media/**": ["./docs/products/photography/**/*.webp"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: Object.entries({
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "Permissions-Policy":
            "camera=(), microphone=(), geolocation=(), payment=()",
          "X-Frame-Options": "DENY",
          "Content-Security-Policy": policy,
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};
export default config;
