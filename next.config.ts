import type { NextConfig } from "next";
import path from "path";

const projectRoot = path.resolve(__dirname);

const nextConfig: NextConfig = {
  turbopack: {
    // ระบุ root ของ project ให้ถูกต้อง
    // เพื่อป้องกัน Next.js เข้าใจผิดจาก package-lock.json ใน parent directory
    root: projectRoot,
    resolveAlias: {
      // บังคับให้ CSS @import "tailwindcss" resolve จาก node_modules ของ project นี้
      tailwindcss: path.join(projectRoot, "node_modules/tailwindcss"),
    },
  },
};

export default nextConfig;
