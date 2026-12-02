import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.QT_VISUAL_PORT && process.env.NODE_ENV === "development" && !process.env.VERCEL ? {
    ...(process.env.QT_VISUAL_CREATOR_ID ? {distDir:".next-organizer"} : {}),
    turbopack: { resolveAlias: { "@/lib/db": "./scripts/visual-database.ts", "@/lib/db/room-creation":"./scripts/visual-room-creation.ts" } },
  } : {}),
  // Old PHP addresses people may have bookmarked or shared keep working
  async redirects() {
    return [
      { source: "/index.php", destination: "/", permanent: true },
      { source: "/privacy.php", destination: "/privacy", permanent: true },
      { source: "/terms.php", destination: "/terms", permanent: true },
      { source: "/refund.php", destination: "/refund", permanent: true },
      { source: "/verify.php", destination: "/verify", permanent: true },
      { source: "/reset.php", destination: "/reset", permanent: true },
      { source: "/forgot.php", destination: "/forgot", permanent: true },
      { source: "/quiz/explore.php", destination: "/quiz/explore", permanent: true },
    ];
  },
};

export default nextConfig;
