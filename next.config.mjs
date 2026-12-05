/** Static export: `npm run build` writes a plain HTML/JS site to ./out
 *  that can be hosted anywhere (Vercel, Netlify, Cloudflare Pages, cPanel...). */
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
