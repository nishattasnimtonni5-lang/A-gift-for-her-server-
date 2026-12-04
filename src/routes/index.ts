import { Router } from "express";
import { getDatabaseStatus } from "../config/db";
import { resolveUserContext } from "../middleware/auth.middleware";
import authRoutes from "./auth.routes";
import eventRoutes from "./event.routes";
import habitRoutes from "./habit.routes";
import journalRoutes from "./journal.routes";
import memoryRoutes from "./memory.routes";
import settingsRoutes from "./settings.routes";
import studyRoutes from "./study.routes";
import taskRoutes from "./task.routes";
import wishlistRoutes from "./wishlist.routes";
import worldRoutes from "./world.routes";

const router = Router();

router.get("/health", (_req, res) => {
  const db = getDatabaseStatus();
  res.status(db.connected ? 200 : 503).json({
    success: db.connected,
    service: "her-little-world-api",
    database: db.databaseName,
    dbConnected: db.connected,
    timestamp: new Date().toISOString(),
  });
});

router.use("/auth", authRoutes);

// All personal data endpoints go through user context resolution
router.use(resolveUserContext);

router.use("/world", worldRoutes);
router.use("/tasks", taskRoutes);
router.use("/habits", habitRoutes);
router.use("/journal", journalRoutes);
router.use("/memories", memoryRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/events", eventRoutes);
router.use("/study", studyRoutes);
router.use("/settings", settingsRoutes);

export default router;
