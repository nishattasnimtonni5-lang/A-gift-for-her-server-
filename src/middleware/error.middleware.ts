import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import multer from "multer";
import { ZodError } from "zod";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details ? { errors: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    const errors = err.issues.map((i) => ({
      field: i.path.join(".") || "body",
      message: i.message,
    }));
    res.status(400).json({
      success: false,
      message: errors[0]?.message || "Validation error",
      errors,
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image file is too large. Maximum allowed size is 5 MB."
        : `File upload error: ${err.message}`;
    res.status(400).json({
      success: false,
      message,
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    res.status(400).json({
      success: false,
      message: errors[0]?.message || "Database validation error",
      errors,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: `Invalid value for ${err.path}`,
    });
    return;
  }

  // MongoDB duplicate key error
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: number }).code === 11000
  ) {
    res.status(409).json({
      success: false,
      message: "A record with this unique value already exists.",
    });
    return;
  }

  const message =
    err instanceof Error ? err.message : "An unexpected server error occurred.";
  console.error("[Server Error]", err);

  res.status(500).json({
    success: false,
    message:
      env.nodeEnv === "production"
        ? "An unexpected server error occurred."
        : message,
  });
}
