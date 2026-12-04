import { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { ZodSchema } from "zod";
import { ApiError } from "../utils/ApiError";

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      }));
      next(new ApiError(400, issues[0]?.message || "Validation failed", issues));
      return;
    }
    req.body = result.data;
    next();
  };
}

export function validateObjectIdParam(paramName: string = "id") {
  return (req: Request, _res: Response, next: NextFunction) => {
    const raw = req.params[paramName];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (!value || !Types.ObjectId.isValid(value)) {
      next(new ApiError(400, `Invalid identifier for "${paramName}".`));
      return;
    }
    next();
  };
}
