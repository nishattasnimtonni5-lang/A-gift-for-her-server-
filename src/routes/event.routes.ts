import { Router } from "express";
import * as eventController from "../controllers/event.controller";
import {
  validateBody,
  validateObjectIdParam,
} from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { createEventSchema, updateEventSchema } from "../validators/schemas";

const router = Router();

router.post(
  "/",
  validateBody(createEventSchema),
  asyncHandler(eventController.createEvent)
);
router.get("/", asyncHandler(eventController.getEvents));
router.get("/date/:date", asyncHandler(eventController.getEventsByDate));
router.get(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(eventController.getEventById)
);
router.patch(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateEventSchema),
  asyncHandler(eventController.updateEvent)
);
router.put(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateEventSchema),
  asyncHandler(eventController.updateEvent)
);
router.delete(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(eventController.deleteEvent)
);

export default router;
