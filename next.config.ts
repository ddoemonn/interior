import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { "/api/mcp": ["./components/interior/**/*"] },
  async redirects() {
    return [
      { source: "/pro", destination: "https://pro.interior.dev", permanent: false },
      { source: "/codebase-map", destination: "https://pro.interior.dev/docs/codebase-map", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
        ],
      },
    ];
  },
};

export default process.env.NODE_ENV === "development" ? async (phase: string, context: { defaultConfig: unknown }) => (await import("vibegarden/next/config")).withVibegarden(nextConfig)(phase, context) : nextConfig;
