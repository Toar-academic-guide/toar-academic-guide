import type { NextConfig } from 'next';
import { PROGRAM_RETIREMENT_REDIRECTS } from './src/lib/seo/programAliases';

const PROGRAM_HUB_REDIRECTS = {
  'industrial-engineering': '/programs/industrial',
  'data-science': '/programs/datascience',
  'computer-science': '/programs/cs',
  'political-science': '/programs/political_science',
  'life-sciences': '/programs/life_sciences',
  'social-humanities': '/programs/social_humanities',
  'business-administration': '/programs/business',
  'special-education': '/programs/special_education',
  'early-childhood': '/programs/early_childhood',
};

const nextConfig: NextConfig = {
  devIndicators: {
    position: 'bottom-left',
  },
  async redirects() {
    const redirects = { ...PROGRAM_RETIREMENT_REDIRECTS, ...PROGRAM_HUB_REDIRECTS };
    return [
      { source: '/programs/civil_eng', destination: '/programs/civil', statusCode: 301 },
      {
        source: '/programs/infosystems',
        destination: '/programs/information_systems',
        statusCode: 301,
      },
      ...Object.entries(redirects).map(([id, destination]) => ({
        source: `/programs/${id}`,
        destination,
        permanent: true as const,
      })),
    ];
  },
  async rewrites() {
    return [
      {
        source: '/ingest/static/:path*',
        destination: 'https://eu-assets.i.posthog.com/static/:path*',
      },
      {
        source: '/ingest/array/:path*',
        destination: 'https://eu-assets.i.posthog.com/array/:path*',
      },
      {
        source: '/ingest/:path*',
        destination: 'https://eu.i.posthog.com/:path*',
      },
    ];
  },
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
