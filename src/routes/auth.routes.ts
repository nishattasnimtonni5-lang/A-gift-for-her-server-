import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { resolveUserContext } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { asyncHandler } from "../utils/asyncHandler";
import { loginSchema, registerSchema } from "../validators/schemas";

const router = Router();

router.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(authController.register)
);
router.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(authController.login)
);
router.get("/me", resolveUserContext, asyncHandler(authController.getMe));

export default router;
