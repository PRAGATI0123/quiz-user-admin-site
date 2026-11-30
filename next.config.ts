import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // mongoose must run as a normal Node dependency, not be bundled
  serverExternalPackages: ["mongoose"],
  // There is another package-lock.json on the Desktop; pin the project root to
  // this folder so Next.js doesn't treat the whole Desktop as the project.
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
