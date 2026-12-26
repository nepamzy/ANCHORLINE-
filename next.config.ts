import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // Keep in sync with OPTIMISABLE_HOSTS in src/components/ui/Photo.tsx.
    remotePatterns: [
      new URL("https://pub-94e2565b8d2a461e9f8da907ffe28ff5.r2.dev/**"),
      new URL("https://res.cloudinary.com/vzqkfl9t/**"),
    ],
  },
};

// withSentryConfig no-ops cleanly (uploads nothing, wraps nothing
// meaningfully) when SENTRY_AUTH_TOKEN isn't set — source-map upload for
// readable stack traces is a nice-to-have wired in later, not required
// for error capture itself to work.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: true,
});
