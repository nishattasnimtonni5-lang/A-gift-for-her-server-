import { Router } from "express";
import * as studyController from "../controllers/study.controller";
import { validateBody } from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import {
  createStudyGoalSchema,
  createStudySessionSchema,
  createStudySubjectSchema,
  updateStudyDurationsSchema,
  updateStudySubjectSchema,
} from "../validators/schemas";

const router = Router();

router.post(
  "/sessions",
  validateBody(createStudySessionSchema),
  asyncHandler(studyController.saveStudySession)
);
router.get("/sessions", asyncHandler(studyController.getStudyHistory));
router.get("/history", asyncHandler(studyController.getStudyHistory));
router.get("/total", asyncHandler(studyController.getTotalStudyTime));
router.get("/subjects", asyncHandler(studyController.getSubjectProgress));
router.post(
  "/subjects",
  validateBody(createStudySubjectSchema),
  asyncHandler(studyController.addStudySubject)
);
router.patch(
  "/subjects/:id",
  validateBody(updateStudySubjectSchema),
  asyncHandler(studyController.updateStudySubject)
);
router.delete(
  "/subjects/:id",
  asyncHandler(studyController.deleteStudySubject)
);
router.put(
  "/durations",
  validateBody(updateStudyDurationsSchema),
  asyncHandler(studyController.updateStudyDurations)
);
router.put(
  "/active-subject",
  asyncHandler(studyController.setActiveStudySubject)
);
router.post(
  "/goals",
  validateBody(createStudyGoalSchema),
  asyncHandler(studyController.addStudyGoal)
);
router.patch(
  "/goals/:id/toggle",
  asyncHandler(studyController.toggleStudyGoal)
);
router.delete("/goals/:id", asyncHandler(studyController.deleteStudyGoal));

export default router;
