import { Router } from "express";
import * as habitController from "../controllers/habit.controller";
import {
  validateBody,
  validateObjectIdParam,
} from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import {
  createHabitSchema,
  toggleHabitCompletionSchema,
  updateHabitSchema,
} from "../validators/schemas";

const router = Router();

router.post(
  "/",
  validateBody(createHabitSchema),
  asyncHandler(habitController.createHabit)
);
router.get("/", asyncHandler(habitController.getHabits));
router.get(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(habitController.getHabitById)
);
router.patch(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateHabitSchema),
  asyncHandler(habitController.updateHabit)
);
router.put(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateHabitSchema),
  asyncHandler(habitController.updateHabit)
);
router.delete(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(habitController.deleteHabit)
);

router.post(
  "/:id/toggle",
  validateObjectIdParam("id"),
  validateBody(toggleHabitCompletionSchema),
  asyncHandler(habitController.toggleHabitCompletion)
);
router.post(
  "/:id/completions",
  validateObjectIdParam("id"),
  validateBody(toggleHabitCompletionSchema),
  asyncHandler(habitController.toggleHabitCompletion)
);
router.get(
  "/:id/completions",
  validateObjectIdParam("id"),
  asyncHandler(habitController.getHabitCompletionHistory)
);

export default router;
