import type { NextConfig } from "next";

/** Media from the Django CMS is optimised by next/image — allow its host. */
const cms = (() => {
  try {
    return new URL(process.env.CMS_MEDIA_URL || process.env.CMS_URL || "http://localhost:8000");
  } catch {
    return new URL("http://localhost:8000");
  }
})();
const isLocal = ["localhost", "127.0.0.1"].includes(cms.hostname);

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image.
  output: process.env.DOCKER_BUILD ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      {
        protocol: cms.protocol.replace(":", "") as "http" | "https",
        hostname: cms.hostname,
        port: cms.port,
        pathname: "/media/**",
      },
    ],
    // Only for local development against `manage.py runserver`.
    dangerouslyAllowLocalIP: isLocal,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
