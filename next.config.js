/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  transpilePackages: ['@mui/x-date-pickers'],

  eslint: {
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;