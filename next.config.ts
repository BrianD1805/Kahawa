import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  async headers() {
    return [
      ...["/submit", "/login", "/register", "/account", "/admin", "/forgot-password","/resend-confirmation", "/update-password", "/auth"].map(path => ({source: path + "/:path*", headers: [
        { key: "Cache-Control", value: "private, no-store, max-age=0, must-revalidate" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Netlify-CDN-Cache-Control", value: "no-store" },
      ]})),
      { source: "/coffee-shops/:path*", headers: [
        { key: "Cache-Control", value: "no-store, max-age=0, must-revalidate" },
        { key: "Netlify-CDN-Cache-Control", value: "no-store" },
      ] },
      { source: "/near-me", headers: [
        { key: "Cache-Control", value: "no-store, max-age=0" },
        { key: "Netlify-CDN-Cache-Control", value: "no-store" },
        { key: "Permissions-Policy", value: "geolocation=(self)" },
      ] },
      { source: "/api/nearby-coffee-shops", headers: [
        { key: "Cache-Control", value: "private, no-store, max-age=0" },
        { key: "Netlify-CDN-Cache-Control", value: "no-store" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ] },
      { source: "/manifest.webmanifest", headers: [
        { key: "Cache-Control", value: "no-cache, must-revalidate" },
      ] },
      { source: "/pwa-status.txt", headers: [
        { key: "Cache-Control", value: "no-store" },
        { key: "Netlify-CDN-Cache-Control", value: "no-store" },
      ] },
      { source: "/sw.js", headers: [
        { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        { key: "Service-Worker-Allowed", value: "/" },
        { key: "Content-Type", value: "application/javascript; charset=utf-8" }
      ] },
      { source: "/:path*", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" }
      ] }
    ];
  }
};
export default config;
