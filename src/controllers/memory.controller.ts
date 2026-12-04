import { Request, Response } from "express";
import { getRequestUserId } from "../middleware/auth.middleware";
import { Memory } from "../models/Memory";
import {
  removeStoredMemoryImage,
  storeMemoryImage,
} from "../services/upload.service";
import { ApiError } from "../utils/ApiError";
import { serializeMemory } from "../utils/serializers";

export async function uploadMemoryImage(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.file) {
    throw new ApiError(400, "Please choose an image file to upload.");
  }

  const uploaded = await storeMemoryImage(req.file);
  res.status(201).json({
    success: true,
    data: uploaded,
  });
}

function resolveValidatedImageUrl(body: {
  imageUrl?: string;
  imageDataUrl?: string;
}): string {
  const url = (body.imageUrl ?? body.imageDataUrl ?? "").trim();
  if (!url) {
    throw new ApiError(400, "A memory image URL is required.");
  }
  if (url.startsWith("data:") && url.length > 10000) {
    throw new ApiError(
      400,
      "Large base64 binaries cannot be stored directly. Please upload via /api/memories/upload."
    );
  }
  return url;
}

export async function createMemory(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const imageUrl = resolveValidatedImageUrl(req.body);

  const memory = await Memory.create({
    title: req.body.title,
    description: req.body.description ?? "",
    imageUrl,
    imagePublicId: req.body.imagePublicId ?? "",
    date: req.body.date,
    favorite: Boolean(req.body.favorite),
    userId,
  });

  res.status(201).json({
    success: true,
    data: serializeMemory(memory),
  });
}

export async function getMemories(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const filter: Record<string, unknown> = { userId };
  if (req.query.favorite === "true") {
    filter.favorite = true;
  }

  const memories = await Memory.find(filter).sort({ date: -1, createdAt: -1 });
  res.status(200).json({
    success: true,
    data: memories.map(serializeMemory),
  });
}

export async function getMemoryById(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const memory = await Memory.findOne({ _id: req.params.id, userId });
  if (!memory) {
    throw new ApiError(404, "Memory not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeMemory(memory),
  });
}

export async function updateMemory(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const existing = await Memory.findOne({ _id: req.params.id, userId });
  if (!existing) {
    throw new ApiError(404, "Memory not found.");
  }

  const updates: Record<string, unknown> = {};
  if (req.body.title !== undefined) updates.title = req.body.title;
  if (req.body.description !== undefined) {
    updates.description = req.body.description;
  }
  if (req.body.date !== undefined) updates.date = req.body.date;
  if (req.body.favorite !== undefined) updates.favorite = req.body.favorite;
  if (req.body.imagePublicId !== undefined) {
    updates.imagePublicId = req.body.imagePublicId;
  }

  let oldImageToDelete: { url: string; publicId?: string } | null = null;
  if (req.body.imageUrl !== undefined || req.body.imageDataUrl !== undefined) {
    const nextUrl = resolveValidatedImageUrl(req.body);
    if (nextUrl !== existing.imageUrl) {
      oldImageToDelete = {
        url: existing.imageUrl,
        publicId: existing.imagePublicId,
      };
    }
    updates.imageUrl = nextUrl;
  }

  const updated = await Memory.findOneAndUpdate(
    { _id: req.params.id, userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (oldImageToDelete) {
    await removeStoredMemoryImage(
      oldImageToDelete.url,
      oldImageToDelete.publicId
    );
  }

  res.status(200).json({
    success: true,
    data: serializeMemory(updated!),
  });
}

export async function toggleMemoryFavorite(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const memory = await Memory.findOne({ _id: req.params.id, userId });
  if (!memory) {
    throw new ApiError(404, "Memory not found.");
  }

  memory.favorite = !memory.favorite;
  await memory.save();

  res.status(200).json({
    success: true,
    data: serializeMemory(memory),
  });
}

export async function deleteMemory(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const memory = await Memory.findOneAndDelete({
    _id: req.params.id,
    userId,
  });

  if (!memory) {
    throw new ApiError(404, "Memory not found.");
  }

  await removeStoredMemoryImage(memory.imageUrl, memory.imagePublicId);

  res.status(200).json({
    success: true,
    message: "Memory deleted successfully.",
    data: { id: memory._id.toString() },
  });
}
