import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone',
  async rewrites() {
    // Use backend hostname in Docker, localhost for local development
    const apiUrl = process.env.NODE_ENV === 'production'
      ? 'http://backend:8000'
      : 'http://localhost:8000';

    return [
      {
        source: '/api/:path*',
        destination: `${apiUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
