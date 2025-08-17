import "dotenv/config";
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// 按优先级加载环境变量文件
config({ path: ".env.local" });
config({ path: ".env.development" });
config({ path: ".env" });

// 检查数据库 URL 是否存在
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set in environment variables");
}

console.log("Using DATABASE_URL:", process.env.DATABASE_URL?.replace(/:[^:@]*@/, ':****@'));

export default defineConfig({
  out: "./src/db/migrations",
  schema: "./src/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
  // 添加详细日志
  verbose: true,
  strict: true,
});
