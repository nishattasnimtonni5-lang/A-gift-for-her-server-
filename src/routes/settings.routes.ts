import { Router } from "express";
import * as settingsController from "../controllers/settings.controller";
import { validateBody } from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { updateSettingsSchema } from "../validators/schemas";

const router = Router();

router.get("/", asyncHandler(settingsController.getUserSettings));
router.put(
  "/",
  validateBody(updateSettingsSchema),
  asyncHandler(settingsController.updateUserSettings)
);
router.patch(
  "/",
  validateBody(updateSettingsSchema),
  asyncHandler(settingsController.updateUserSettings)
);

export default router;
