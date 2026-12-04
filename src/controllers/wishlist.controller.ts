import { Request, Response } from "express";
import { getRequestUserId } from "../middleware/auth.middleware";
import { WishlistItem } from "../models/WishlistItem";
import { ApiError } from "../utils/ApiError";
import { serializeWishlistItem } from "../utils/serializers";

export async function createWishlistItem(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const item = await WishlistItem.create({
    ...req.body,
    completed: Boolean(req.body.completed),
    userId,
  });

  res.status(201).json({
    success: true,
    data: serializeWishlistItem(item),
  });
}

export async function getWishlistItems(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const { term, category, completed } = req.query;

  const filter: Record<string, unknown> = { userId };
  if (term === "short-term" || term === "long-term") filter.term = term;
  if (typeof category === "string" && category !== "All") {
    filter.category = category;
  }
  if (completed === "true") filter.completed = true;
  if (completed === "false") filter.completed = false;

  const items = await WishlistItem.find(filter).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    data: items.map(serializeWishlistItem),
  });
}

export async function getWishlistItemById(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const item = await WishlistItem.findOne({ _id: req.params.id, userId });
  if (!item) {
    throw new ApiError(404, "Wishlist item not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeWishlistItem(item),
  });
}

export async function updateWishlistItem(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const item = await WishlistItem.findOneAndUpdate(
    { _id: req.params.id, userId },
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!item) {
    throw new ApiError(404, "Wishlist item not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeWishlistItem(item),
  });
}

export async function toggleWishlistItem(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const item = await WishlistItem.findOne({ _id: req.params.id, userId });
  if (!item) {
    throw new ApiError(404, "Wishlist item not found.");
  }

  const explicit =
    typeof req.body?.completed === "boolean" ? req.body.completed : undefined;
  item.completed = explicit !== undefined ? explicit : !item.completed;
  await item.save();

  res.status(200).json({
    success: true,
    data: serializeWishlistItem(item),
  });
}

export async function deleteWishlistItem(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const item = await WishlistItem.findOneAndDelete({
    _id: req.params.id,
    userId,
  });

  if (!item) {
    throw new ApiError(404, "Wishlist item not found.");
  }

  res.status(200).json({
    success: true,
    message: "Wishlist item deleted successfully.",
    data: { id: item._id.toString() },
  });
}
