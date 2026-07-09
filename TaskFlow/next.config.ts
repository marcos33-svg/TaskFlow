import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable React strict mode for better development
  reactStrictMode: true,
  
  // Important: Keep this as false to prevent routing issues
  trailingSlash: false,
  
  // Allow proper handling of client-side routes
  eslint: {
    ignoreDuringBuilds: false,
  },
  
  // Ensure proper image handling
  images: {
    unoptimized: true, // Since we're using static assets
  },
};

export default nextConfig;
