/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `http://backend:5000/api/:path*`,
      },
    ];
  },
  // Output standalone for production deployment
  output: 'standalone',
};

module.exports = nextConfig;
