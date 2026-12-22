/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75, 80, 82, 85, 88],
  },
  reactStrictMode: true,
};
export default nextConfig;
