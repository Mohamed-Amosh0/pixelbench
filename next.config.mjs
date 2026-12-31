/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fully static export: every route becomes a pre-rendered HTML file in /out.
  // Deploys on Cloudflare Pages, Vercel, Netlify or any static host for free.
  output: 'export',
  trailingSlash: false,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
