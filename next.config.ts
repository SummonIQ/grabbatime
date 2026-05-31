import { withSentryConfig } from '@sentry/nextjs';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'support.apple.com',
        port: '',
        pathname: '/content/dam/edam/applecare/images/**',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
        port: '',
        pathname: '/wikipedia/commons/**',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'www.gstatic.com',
        port: '',
        pathname: '/images/branding/product/**',
        search: '',
      },
    ],
  },
  experimental: {
    authInterrupts: true,
    dynamicOnHover: true,
    preloadEntriesOnStart: true,
    inlineCss: true,
    prerenderEarlyExit: true,
    linkNoTouchStart: true,
    optimizeCss: true,
    scrollRestoration: true,
    optimizeServerReact: true,
    typedEnv: true,
    viewTransition: true,
    useCache: true,
    mcpServer: true,
    serverComponentsHmrCache: true,
  },
  reactStrictMode: true,
  typedRoutes: true,
  generateBuildId: async () => {
    return 'build-' + Date.now();
  },
};

// Only wrap with Sentry when the required build-time vars are present.
// This avoids breaking local dev or deploys that don't use Sentry.
const hasSentryBuildConfig =
  process.env.SENTRY_ORG && process.env.SENTRY_PROJECT && process.env.SENTRY_AUTH_TOKEN;

export default hasSentryBuildConfig
  ? withSentryConfig(nextConfig, {
      automaticVercelMonitors: true,
      disableLogger: true,
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      silent: !process.env.CI,
      tunnelRoute: '/monitoring',
      widenClientFileUpload: true,
    })
  : nextConfig;
