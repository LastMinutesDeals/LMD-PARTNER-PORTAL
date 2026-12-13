import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  output: 'standalone',
  images: {
    domains: [
      'lastminutedeal.s3.ap-southeast-2.amazonaws.com',
      'lastminutessdeal.s3.ap-south-1.amazonaws.com',
      'example.com',
      'images.oyoroomscdn.com'
    ],
  },
  async rewrites() {
    return [
      {
        source: '/lmd/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
