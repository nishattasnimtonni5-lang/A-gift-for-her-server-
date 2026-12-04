import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value.toLowerCase() === "true";
}

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri:
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/her_little_world",
  mongodbDbName: process.env.MONGODB_DB_NAME || "her_little_world",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  serverPublicUrl:
    process.env.SERVER_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`,
  requireAuth: parseBoolean(process.env.REQUIRE_AUTH, false),
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "dev-only-her-little-world-secret-change-in-prod"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  defaultUserName: process.env.DEFAULT_USER_NAME || "Chumki",
  defaultUserEmail:
    process.env.DEFAULT_USER_EMAIL || "chumki@herlittleworld.local",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
};

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.cloudinary.cloudName &&
      env.cloudinary.apiKey &&
      env.cloudinary.apiSecret
  );
}
