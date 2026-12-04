import { Router } from "express";
import * as wishlistController from "../controllers/wishlist.controller";
import {
  validateBody,
  validateObjectIdParam,
} from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import {
  createWishlistSchema,
  updateWishlistSchema,
} from "../validators/schemas";

const router = Router();

router.post(
  "/",
  validateBody(createWishlistSchema),
  asyncHandler(wishlistController.createWishlistItem)
);
router.get("/", asyncHandler(wishlistController.getWishlistItems));
router.get(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(wishlistController.getWishlistItemById)
);
router.patch(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateWishlistSchema),
  asyncHandler(wishlistController.updateWishlistItem)
);
router.put(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateWishlistSchema),
  asyncHandler(wishlistController.updateWishlistItem)
);
router.patch(
  "/:id/toggle",
  validateObjectIdParam("id"),
  asyncHandler(wishlistController.toggleWishlistItem)
);
router.delete(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(wishlistController.deleteWishlistItem)
);

export default router;
