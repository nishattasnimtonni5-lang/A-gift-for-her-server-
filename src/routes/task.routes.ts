import { Router } from "express";
import * as taskController from "../controllers/task.controller";
import {
  validateBody,
  validateObjectIdParam,
} from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { createTaskSchema, updateTaskSchema } from "../validators/schemas";

const router = Router();

router.post(
  "/",
  validateBody(createTaskSchema),
  asyncHandler(taskController.createTask)
);
router.get("/", asyncHandler(taskController.getTasks));
router.get(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(taskController.getTaskById)
);
router.patch(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateTaskSchema),
  asyncHandler(taskController.updateTask)
);
router.put(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateTaskSchema),
  asyncHandler(taskController.updateTask)
);
router.patch(
  "/:id/toggle",
  validateObjectIdParam("id"),
  asyncHandler(taskController.toggleTask)
);
router.delete(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(taskController.deleteTask)
);

export default router;
