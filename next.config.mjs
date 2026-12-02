/** @type {import('next').NextConfig} */
const nextConfig = {
  // Research now opens in place on the homepage.
  async redirects() {
    return [
      { source: "/research", destination: "/#research", permanent: false },
    ]
  },
  images: {
    remotePatterns: [
      {
        hostname: "a.ltrbxd.com",
        protocol: "https",
      },
      {
        hostname: "is1-ssl.mzstatic.com",
        protocol: "https",
      },
      {
        hostname: "is2-ssl.mzstatic.com",
        protocol: "https",
      },
      {
        hostname: "is3-ssl.mzstatic.com",
        protocol: "https",
      },
      {
        hostname: "is4-ssl.mzstatic.com",
        protocol: "https",
      },
      {
        hostname: "is5-ssl.mzstatic.com",
        protocol: "https",
      },
    ],
  },
}

export default nextConfig
