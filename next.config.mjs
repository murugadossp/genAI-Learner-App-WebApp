/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  serverExternalPackages: ["firebase-admin"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/lessons/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async redirects() {
    // /course is the original chapter 2 page. Chapter 2 now has its generated
    // course page, so send visitors there permanently.
    return [
      { source: "/course", destination: "/course/chapter-2", permanent: true },
    ];
  },
};

export default nextConfig;
