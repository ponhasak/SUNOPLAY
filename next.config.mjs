/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['music-metadata'],
  outputFileTracingIncludes: { '/api/library': ['./public/covers/**'] },
};
export default nextConfig;
