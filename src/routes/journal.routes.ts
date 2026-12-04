import { Router } from "express";
import * as journalController from "../controllers/journal.controller";
import {
  validateBody,
  validateObjectIdParam,
} from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import {
  createJournalSchema,
  updateJournalSchema,
} from "../validators/schemas";

const router = Router();

router.post(
  "/",
  validateBody(createJournalSchema),
  asyncHandler(journalController.createJournalEntry)
);
router.get("/", asyncHandler(journalController.getJournalEntries));
router.get(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(journalController.getJournalEntryById)
);
router.patch(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateJournalSchema),
  asyncHandler(journalController.updateJournalEntry)
);
router.put(
  "/:id",
  validateObjectIdParam("id"),
  validateBody(updateJournalSchema),
  asyncHandler(journalController.updateJournalEntry)
);
router.delete(
  "/:id",
  validateObjectIdParam("id"),
  asyncHandler(journalController.deleteJournalEntry)
);

export default router;
