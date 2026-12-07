import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@page-avatar/core', '@page-avatar/react', '@page-avatar/assets'],
};

export default nextConfig;
