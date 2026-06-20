import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Supabase Storage public bucket for tenant logos/photos
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  experimental: {
    // Server Actions are stable in Next 15; kept explicit for clarity.
  },
};

export default nextConfig;
