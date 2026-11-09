import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Development only: lets phones and laptops on the same Wi-Fi load the dev server's scripts.
  // Set DEV_ALLOWED_ORIGINS in .env.local (comma-separated IPs or hosts); production ignores it.
  allowedDevOrigins: (process.env.DEV_ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  turbopack: { root: path.resolve(".") },
  // The old HTML prototype had /resources/mentors; mentorship now lives at /mentorship.
  async redirects() {
    return [{ source: "/resources/mentors", destination: "/mentorship/get-a-mentor", permanent: true }];
  },
};

export default nextConfig;
