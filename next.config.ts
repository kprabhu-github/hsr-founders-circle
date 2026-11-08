import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: { root: path.resolve(".") },
  // The old HTML prototype had /resources/mentors; mentorship now lives at /mentorship.
  async redirects() {
    return [{ source: "/resources/mentors", destination: "/mentorship/get-a-mentor", permanent: true }];
  },
};

export default nextConfig;
