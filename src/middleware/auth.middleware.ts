import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { env } from "../config/env";
import { User } from "../models/User";
import { ensureDefaultUser, seedStarterWorldForUser } from "../services/seed.service";
import { ApiError } from "../utils/ApiError";

export interface AuthenticatedRequest extends Request {
  userId?: Types.ObjectId;
}

interface JwtPayload {
  userId: string;
  email: string;
}

export async function resolveUserContext(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : "";

    if (token) {
      if (!env.jwtSecret) {
        throw new ApiError(500, "Authentication secret is not configured.");
      }
      const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
      if (!decoded?.userId || !Types.ObjectId.isValid(decoded.userId)) {
        throw new ApiError(401, "Invalid authentication token.");
      }
      const user = await User.findById(decoded.userId);
      if (!user) {
        throw new ApiError(401, "User associated with token no longer exists.");
      }
      req.userId = user._id as Types.ObjectId;
      next();
      return;
    }

    if (env.requireAuth) {
      throw new ApiError(401, "Authentication required. Please sign in.");
    }

    // Single-user birthday sanctuary mode: resolve & auto-seed the default user
    const defaultUser = await ensureDefaultUser();
    const userId = defaultUser._id as Types.ObjectId;
    await seedStarterWorldForUser(userId, false);
    req.userId = userId;
    next();
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) {
      next(new ApiError(401, "Invalid or expired authentication token."));
      return;
    }
    next(err);
  }
}

export function getRequestUserId(req: Request): Types.ObjectId {
  const userId = (req as AuthenticatedRequest).userId;
  if (!userId) {
    throw new ApiError(401, "User context is missing.");
  }
  return userId;
}
