import { Request, Response } from "express";
import { getRequestUserId } from "../middleware/auth.middleware";
import { JournalEntry } from "../models/JournalEntry";
import { ApiError } from "../utils/ApiError";
import { serializeJournalEntry } from "../utils/serializers";

export async function createJournalEntry(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const entry = await JournalEntry.create({
    ...req.body,
    userId,
  });

  res.status(201).json({
    success: true,
    data: serializeJournalEntry(entry),
  });
}

export async function getJournalEntries(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const { mood, search } = req.query;

  const filter: Record<string, unknown> = { userId };
  if (typeof mood === "string" && mood !== "all") {
    filter.mood = mood;
  }
  if (typeof search === "string" && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ title: regex }, { content: regex }, { tags: regex }];
  }

  const entries = await JournalEntry.find(filter).sort({
    date: -1,
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    data: entries.map(serializeJournalEntry),
  });
}

export async function getJournalEntryById(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const entry = await JournalEntry.findOne({ _id: req.params.id, userId });
  if (!entry) {
    throw new ApiError(404, "Journal entry not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeJournalEntry(entry),
  });
}

export async function updateJournalEntry(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const entry = await JournalEntry.findOneAndUpdate(
    { _id: req.params.id, userId },
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!entry) {
    throw new ApiError(404, "Journal entry not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeJournalEntry(entry),
  });
}

export async function deleteJournalEntry(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const entry = await JournalEntry.findOneAndDelete({
    _id: req.params.id,
    userId,
  });

  if (!entry) {
    throw new ApiError(404, "Journal entry not found.");
  }

  res.status(200).json({
    success: true,
    message: "Journal entry deleted successfully.",
    data: { id: entry._id.toString() },
  });
}
