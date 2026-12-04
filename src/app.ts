import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { connectDatabase } from "./config/db";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import apiRoutes from "./routes";
import {
  ensureSeedMemoryAssets,
  UPLOADS_ROOT,
} from "./services/upload.service";

export function createApp() {
  const app = express();

  ensureSeedMemoryAssets();

  const allowedOrigins = env.clientUrl
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    })
  );

  if (env.nodeEnv !== "test") {
    app.use(morgan("dev"));
  }

  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true, limit: "2mb" }));

  // Serve uploaded memory photos and starter seed assets
  app.use(
    "/uploads",
    express.static(UPLOADS_ROOT, {
      maxAge: "7d",
      fallthrough: false,
    })
  );

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      name: "Her Little World API",
      health: "/api/health",
    });
  });

  app.use("/api", (_req, _res, next) => {
    connectDatabase()
      .then(() => next())
      .catch(next);
  });
  app.use("/api", apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
