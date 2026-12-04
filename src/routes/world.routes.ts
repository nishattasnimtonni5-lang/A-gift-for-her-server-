import { Router } from "express";
import * as worldController from "../controllers/world.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get("/", asyncHandler(worldController.getWorld));
router.post("/reset", asyncHandler(worldController.resetWorld));
router.post("/import", asyncHandler(worldController.importWorld));

export default router;
