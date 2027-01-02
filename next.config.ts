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
  outputFileTracingIncludes: {
    "/storefront-lab": [
      "./docs/cinematic/delivery/noctis-v1/noctis-portrait-760.avif",
    ],
    "/3d-lab/universe/media/**": [
      "./docs/3d/universe/models/*.glb",
      "./docs/3d/universe/runtime/*.glb",
      "./docs/3d/universe/textures/*",
    ],
    "/3d-lab/media/**": [
      "./docs/3d/assets/noctis-monolith.glb",
      "./docs/products/references/views.svg",
    ],
    "/cinematic-lab/media/**": [
      "./docs/cinematic/media/**/*.webp",
      "./docs/products/photography/**/*.webp",
    ],
    "/product-lab/media/**": ["./docs/products/photography/**/*.webp"],
  },
  pageExtensions: [
    ...(production ? [] : ["dev.tsx"]),
    "tsx",
    "ts",
    "jsx",
    "js",
  ],
  devIndicators: false,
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
