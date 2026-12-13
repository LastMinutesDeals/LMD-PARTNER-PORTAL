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
    const origin = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "").replace(/\/lmd\/api(?:\/v1)?$/, "");
    if (!/^https?:\/\/[^/]+$/.test(origin)) throw new Error("Configure BACKEND_URL as the existing backend origin");
    return [
      {
        source: '/lmd/api/:path*',
        destination: `${origin}/lmd/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
