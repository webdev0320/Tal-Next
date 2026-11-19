import { createRequire } from 'module';
const require = createRequire(import.meta.url);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The live site is plain HTML on LiteSpeed (no Node server): `next build`
  // must write the static site to out/, which the deploy rsyncs.
  // Dev stays a normal server so URLs missing from generateStaticParams
  // (e.g. a page disabled/deleted in the admin) render the proper 404 page
  // instead of an "output: export" missing-param 500 error.
  output: process.env.NODE_ENV === 'production' ? 'export' : undefined,
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  
  // webpack config removed as it broke wp-content.js file imports
};

export default nextConfig;