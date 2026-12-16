import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/lenses/map-of-consciousness', destination: '/map', permanent: true },
      { source: '/library', destination: '/wiki', permanent: true },
    ];
  },
};

export default nextConfig;
