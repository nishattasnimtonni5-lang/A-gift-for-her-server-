import { Router } from "express";
import * as memoryController from "../controllers/memory.controller";
import {
  validateBody,
  validateObjectIdParam,
} from "../middleware/validate.middleware";
import { memoryImageUpload } from "../services/upload.service";
import { asyncHandler } from "../utils/asyncHandler";
import { createMemorySchema, updateMemorySchema } from "../validators/schemas";

const router = Router();

router.post(
  "/upload",
  memoryImageUpload.single("image"),
  asyncHandler(memoryController.uploadMemoryImage)
);
router.post(
  "/",
  validateBody(createMemorySchema),
  asyncHandler(memoryController.createMemory)
);
router.get("/", asyncHandler(memoryController.getMemories));
router.get(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(memoryController.getMemoryById)
);
router.patch(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateMemorySchema),
  asyncHandler(memoryController.updateMemory)
);
router.put(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateMemorySchema),
  asyncHandler(memoryController.updateMemory)
);
router.patch(
  "/:id/favorite",
  validateObjectIdParam("id"),
  asyncHandler(memoryController.toggleMemoryFavorite)
);
router.delete(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(memoryController.deleteMemory)
);

export default router;
