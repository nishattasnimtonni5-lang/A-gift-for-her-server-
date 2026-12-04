import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import jwt, { SignOptions } from "jsonwebtoken";
import { Types } from "mongoose";
import { env } from "../config/env";
import { getRequestUserId } from "../middleware/auth.middleware";
import { User } from "../models/User";
import { seedStarterWorldForUser } from "../services/seed.service";
import { ApiError } from "../utils/ApiError";

function signToken(userId: string, email: string): string {
  if (!env.jwtSecret) {
    throw new ApiError(500, "JWT secret is not configured.");
  }
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  };
  return jwt.sign({ userId, email }, env.jwtSecret, options);
}

export async function register(req: Request, res: Response): Promise<void> {
  const { name, email, password } = req.body as {
    name: string;
    email: string;
    password: string;
  };

  const normalizedEmail = email.toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    isDefault: false,
  });

  await seedStarterWorldForUser(user._id as Types.ObjectId, false);
  const token = signToken(user._id.toString(), user.email);

  res.status(201).json({
    success: true,
    data: {
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      },
    },
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email: string; password: string };

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password"
  );
  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const matches = await bcrypt.compare(password, user.password);
  if (!matches) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const token = signToken(user._id.toString(), user.email);

  res.status(200).json({
    success: true,
    data: {
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      },
    },
  });
}

export async function getMe(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  res.status(200).json({
    success: true,
    data: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    },
  });
}
