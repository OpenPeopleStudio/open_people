import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const SUPER_ADMIN_DOMAIN = process.env.SUPER_ADMIN_DOMAIN || "app.openpeople.ai";

const nextConfig: NextConfig = {
  // Use Turbopack (Next.js 16 default) even though we also supply webpack plugins (e.g., Sentry)
  // An explicit empty config silences the “webpack config and no turbopack config” error.
  turbopack: {},
  outputFileTracingIncludes: {
    "/api/ask": ["./content/ask/**/*"],
    "/api/ask/follow-up": ["./content/ask/**/*"],
  },

  async rewrites() {
    return [
      { source: "/.env", destination: "/api/lantern/probe?path=/.env" },
      { source: "/.env.local", destination: "/api/lantern/probe?path=/.env.local" },
      { source: "/.env.production", destination: "/api/lantern/probe?path=/.env.production" },
      { source: "/.git/:path*", destination: "/api/lantern/probe?path=/.git" },
      { source: "/.aws/:path*", destination: "/api/lantern/probe?path=/.aws" },
      { source: "/wp-admin", destination: "/api/lantern/probe?path=/wp-admin" },
      { source: "/wp-admin/:path*", destination: "/api/lantern/probe?path=/wp-admin" },
      { source: "/wp-login.php", destination: "/api/lantern/probe?path=/wp-login.php" },
      { source: "/xmlrpc.php", destination: "/api/lantern/probe?path=/xmlrpc.php" },
      { source: "/phpmyadmin", destination: "/api/lantern/probe?path=/phpmyadmin" },
      { source: "/phpmyadmin/:path*", destination: "/api/lantern/probe?path=/phpmyadmin" },
      { source: "/actuator/:path*", destination: "/api/lantern/probe?path=/actuator" },
      { source: "/server-status", destination: "/api/lantern/probe?path=/server-status" },
      { source: "/vendor/phpunit/:path*", destination: "/api/lantern/probe?path=/vendor/phpunit" },
      { source: "/config.php", destination: "/api/lantern/probe?path=/config.php" },
      { source: "/backup/:path*", destination: "/api/lantern/probe?path=/backup" },
    ];
  },

  // Handle redirects at the config level
  async redirects() {
    const retiredMarketing = [
      "/pricing",
      "/signup",
      "/documentation",
      "/api-reference",
      "/integrations",
      "/blog",
      "/changelog",
      "/careers",
      "/support",
      "/security",
      "/onboarding/pending",
    ] as const;

    return [
      // Retired SaaS marketing → company home (Phase 2 public face)
      ...retiredMarketing.map((source) => ({
        source,
        destination: "/",
        permanent: true,
      })),
      {
        source: "/login",
        destination: "https://app.openpeople.ai",
        permanent: false,
      },
      {
        source: "/data-centre",
        destination: "/compute",
        permanent: false,
      },
      {
        source: "/data-centre/",
        destination: "/compute",
        permanent: false,
      },
      {
        source: "/datacentre",
        destination: "/compute",
        permanent: false,
      },
      {
        source: "/vision",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/approach",
        destination: "/about",
        permanent: true,
      },

      // Redirect super admin root to /super-admin
      {
        source: '/',
        destination: '/super-admin',
        permanent: false,
        has: [
          {
            type: 'host',
            value: SUPER_ADMIN_DOMAIN,
          },
        ],
      },
      {
        source: '/',
        destination: '/super-admin',
        permanent: false,
        has: [
          {
            type: 'host',
            value: 'app.localhost',
          },
        ],
      },
      {
        source: '/',
        destination: '/super-admin',
        permanent: false,
        has: [
          {
            type: 'host',
            value: 'super.localhost',
          },
        ],
      },
    ];
  },

  // Handle domain-based routing through headers
  async headers() {
    return [
      // Partner brief: shareable URL, not for search indexes
      {
        source: "/coalition",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/lantern",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/lantern/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/internal",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/internal/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // Marketing domain headers
      {
        source: '/:path*',
        headers: [
          {
            key: 'x-route-type',
            value: 'marketing',
          },
        ],
        has: [
          {
            type: 'host',
            value: 'openpeople.ai',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'x-route-type',
            value: 'marketing',
          },
        ],
        has: [
          {
            type: 'host',
            value: 'www.openpeople.ai',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'x-route-type',
            value: 'marketing',
          },
        ],
        has: [
          {
            type: 'host',
            value: 'localhost',
          },
        ],
      },
      // Super admin domain headers
      {
        source: '/:path*',
        headers: [
          {
            key: 'x-route-type',
            value: 'super-admin',
          },
        ],
        has: [
          {
            type: 'host',
            value: SUPER_ADMIN_DOMAIN,
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'x-route-type',
            value: 'super-admin',
          },
        ],
        has: [
          {
            type: 'host',
            value: 'app.localhost',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'x-route-type',
            value: 'super-admin',
          },
        ],
        has: [
          {
            type: 'host',
            value: 'super.localhost',
          },
        ],
      },
      // Tenant domain headers (default)
      {
        source: '/:path*',
        headers: [
          {
            key: 'x-route-type',
            value: 'tenant',
          },
        ],
        missing: [
          {
            type: 'host',
            value: 'openpeople.ai',
          },
          {
            type: 'host',
            value: 'www.openpeople.ai',
          },
          {
            type: 'host',
            value: 'localhost',
          },
          {
            type: 'host',
            value: SUPER_ADMIN_DOMAIN,
          },
          {
            type: 'host',
            value: 'app.localhost',
          },
          {
            type: 'host',
            value: 'super.localhost',
          },
        ],
      },
    ];
  },
};

const sentryOptions = {
  // For all available options, see:
  // https://github.com/getsentry/sentry-webpack-plugin#options

  ...(process.env.SENTRY_ORG ? { org: process.env.SENTRY_ORG } : {}),
  ...(process.env.SENTRY_PROJECT ? { project: process.env.SENTRY_PROJECT } : {}),

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: "/monitoring",

  // Hides source maps from generated client bundles
  hideSourceMaps: true,

  // Automatically tree-shake Sentry logger statements to reduce bundle size
  disableLogger: true,

  // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
  // See the following for more information:
  // https://docs.sentry.io/product/cron/get-started/#vercel-cron-monitors
  automaticVercelMonitors: true,
};

export default withSentryConfig(nextConfig, sentryOptions);
