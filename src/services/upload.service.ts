import crypto from "crypto";
import fs from "fs";
import path from "path";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { env, isCloudinaryConfigured } from "../config/env";
import { ApiError } from "../utils/ApiError";

export const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");
export const MEMORIES_UPLOAD_DIR = path.join(UPLOADS_ROOT, "memories");
export const SEED_UPLOAD_DIR = path.join(UPLOADS_ROOT, "seed");

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function ensureUploadDirectories(): void {
  fs.mkdirSync(MEMORIES_UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(SEED_UPLOAD_DIR, { recursive: true });

  const gitkeepPath = path.join(MEMORIES_UPLOAD_DIR, ".gitkeep");
  if (!fs.existsSync(gitkeepPath)) {
    fs.writeFileSync(gitkeepPath, "");
  }
}

function createPastelMemorySvg(
  bg1: string,
  bg2: string,
  accent: string,
  title: string,
  emoji: string
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#g)" rx="24"/>
  <circle cx="140" cy="120" r="95" fill="${accent}" opacity="0.25"/>
  <circle cx="670" cy="470" r="120" fill="${accent}" opacity="0.22"/>
  <circle cx="400" cy="270" r="115" fill="#ffffff" opacity="0.55"/>
  <text x="400" y="295" font-size="92" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
  <text x="400" y="450" font-family="Georgia, serif" font-size="30" fill="#4A354D" text-anchor="middle" font-weight="600">${title}</text>
</svg>`;
}

export function ensureSeedMemoryAssets(): void {
  ensureUploadDirectories();

  const seeds = [
    {
      filename: "mem-1.svg",
      svg: createPastelMemorySvg(
        "#FDE2EC",
        "#E9D8FD",
        "#F472B6",
        "Golden Hour Giggles",
        "🌸"
      ),
    },
    {
      filename: "mem-2.svg",
      svg: createPastelMemorySvg(
        "#EDE9FE",
        "#FCE7F3",
        "#A78BFA",
        "Cozy Movie Night",
        "🎀"
      ),
    },
    {
      filename: "mem-3.svg",
      svg: createPastelMemorySvg(
        "#FFF1E6",
        "#FCE7F3",
        "#FB923C",
        "Birthday Sparkle Day",
        "🎂"
      ),
    },
  ];

  for (const item of seeds) {
    const filePath = path.join(SEED_UPLOAD_DIR, item.filename);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, item.svg, "utf-8");
    }
  }
}

export const memoryImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TO_EXT[file.mimetype]) {
      cb(
        new ApiError(
          400,
          "Invalid image file type. Only JPG, PNG, WebP, and GIF images are allowed."
        )
      );
      return;
    }
    cb(null, true);
  },
});

export interface UploadedImageResult {
  imageUrl: string;
  imagePublicId?: string;
  storageProvider: "cloudinary" | "local";
}

export async function storeMemoryImage(
  file: Express.Multer.File
): Promise<UploadedImageResult> {
  const ext = ALLOWED_MIME_TO_EXT[file.mimetype];
  if (!ext) {
    throw new ApiError(
      400,
      "Unsupported image format. Please upload JPG, PNG, WebP, or GIF."
    );
  }

  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
    });

    const uploadResult = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "her-little-world/memories",
          resource_type: "image",
        },
        (error, result) => {
          if (error || !result) {
            reject(
              new ApiError(
                502,
                "Failed to upload image to Cloudinary storage."
              )
            );
            return;
          }
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
          });
        }
      );
      stream.end(file.buffer);
    });

    return {
      imageUrl: uploadResult.secure_url,
      imagePublicId: uploadResult.public_id,
      storageProvider: "cloudinary",
    };
  }

  ensureUploadDirectories();
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const targetPath = path.join(MEMORIES_UPLOAD_DIR, filename);
  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    imageUrl: `/uploads/memories/${filename}`,
    storageProvider: "local",
  };
}

export async function removeStoredMemoryImage(
  imageUrl: string,
  imagePublicId?: string
): Promise<void> {
  if (imagePublicId && isCloudinaryConfigured()) {
    try {
      cloudinary.config({
        cloud_name: env.cloudinary.cloudName,
        api_key: env.cloudinary.apiKey,
        api_secret: env.cloudinary.apiSecret,
      });
      await cloudinary.uploader.destroy(imagePublicId);
    } catch {
      // Do not fail deletion if external asset cleanup errors
    }
    return;
  }

  if (imageUrl.startsWith("/uploads/memories/")) {
    const filename = path.basename(imageUrl);
    const localPath = path.join(MEMORIES_UPLOAD_DIR, filename);
    if (localPath.startsWith(MEMORIES_UPLOAD_DIR) && fs.existsSync(localPath)) {
      await fs.promises.unlink(localPath).catch(() => undefined);
    }
  }
}
