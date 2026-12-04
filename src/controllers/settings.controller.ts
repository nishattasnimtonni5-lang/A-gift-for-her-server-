import { Request, Response } from "express";
import { getRequestUserId } from "../middleware/auth.middleware";
import { UserSettings } from "../models/UserSettings";
import { ApiError } from "../utils/ApiError";
import { serializeUserSettings } from "../utils/serializers";

export async function getUserSettings(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeUserSettings(settings),
  });
}

export async function updateUserSettings(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const settings = await UserSettings.findOne({ userId });
  if (!settings) {
    throw new ApiError(404, "User settings not found.");
  }

  const body = req.body as Record<string, unknown>;
  const nestedPrefs = (body.preferences ?? {}) as Record<string, unknown>;

  if (typeof body.displayName === "string") {
    settings.displayName = body.displayName;
  }

  const mergedPrefs = {
    tagline:
      (body.tagline as string | undefined) ??
      (nestedPrefs.tagline as string | undefined),
    birthdayDate:
      (body.birthdayDate as string | undefined) ??
      (nestedPrefs.birthdayDate as string | undefined),
    themePalette:
      (body.themePalette as "sakura" | "peach" | "lilac" | "mint" | undefined) ??
      (nestedPrefs.themePalette as
        | "sakura"
        | "peach"
        | "lilac"
        | "mint"
        | undefined),
    colorMode:
      (body.colorMode as "light" | "dark" | undefined) ??
      (nestedPrefs.colorMode as "light" | "dark" | undefined),
    soundEnabled:
      (body.soundEnabled as boolean | undefined) ??
      (nestedPrefs.soundEnabled as boolean | undefined),
    siblingLetter:
      (body.siblingLetter as string | undefined) ??
      (nestedPrefs.siblingLetter as string | undefined),
    siblingSignature:
      (body.siblingSignature as string | undefined) ??
      (nestedPrefs.siblingSignature as string | undefined),
    claimedCoupons:
      (body.claimedCoupons as string[] | undefined) ??
      (nestedPrefs.claimedCoupons as string[] | undefined),
  };

  if (mergedPrefs.tagline !== undefined) {
    settings.preferences.tagline = mergedPrefs.tagline;
  }
  if (mergedPrefs.birthdayDate !== undefined) {
    settings.preferences.birthdayDate = mergedPrefs.birthdayDate;
  }
  if (mergedPrefs.themePalette !== undefined) {
    settings.preferences.themePalette = mergedPrefs.themePalette;
  }
  if (mergedPrefs.colorMode !== undefined) {
    settings.preferences.colorMode = mergedPrefs.colorMode;
  }
  if (mergedPrefs.soundEnabled !== undefined) {
    settings.preferences.soundEnabled = mergedPrefs.soundEnabled;
  }
  if (mergedPrefs.siblingLetter !== undefined) {
    settings.preferences.siblingLetter = mergedPrefs.siblingLetter;
  }
  if (mergedPrefs.siblingSignature !== undefined) {
    settings.preferences.siblingSignature = mergedPrefs.siblingSignature;
  }
  if (mergedPrefs.claimedCoupons !== undefined) {
    settings.preferences.claimedCoupons = mergedPrefs.claimedCoupons;
  }

  if (typeof body.theme === "string" && body.theme.trim()) {
    settings.theme = body.theme.trim();
  } else {
    settings.theme = `${settings.preferences.themePalette}-${settings.preferences.colorMode}`;
  }

  await settings.save();

  res.status(200).json({
    success: true,
    data: serializeUserSettings(settings),
  });
}
