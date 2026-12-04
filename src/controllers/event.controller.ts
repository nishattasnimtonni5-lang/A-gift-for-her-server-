import { Request, Response } from "express";
import { getRequestUserId } from "../middleware/auth.middleware";
import { CalendarEvent } from "../models/CalendarEvent";
import { ApiError } from "../utils/ApiError";
import { serializeCalendarEvent } from "../utils/serializers";

export async function createEvent(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const { title, description, notes, date, time, category, isYearly } =
    req.body;

  const event = await CalendarEvent.create({
    title,
    description: description ?? notes ?? "",
    date,
    time: time ?? "",
    category,
    isYearly: Boolean(isYearly),
    userId,
  });

  res.status(201).json({
    success: true,
    data: serializeCalendarEvent(event),
  });
}

export async function getEvents(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const events = await CalendarEvent.find({ userId }).sort({
    date: 1,
    createdAt: 1,
  });

  res.status(200).json({
    success: true,
    data: events.map(serializeCalendarEvent),
  });
}

export async function getEventsByDate(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const rawDate = req.params.date;
  const dateParam = Array.isArray(rawDate) ? rawDate[0] : rawDate;

  if (!dateParam || !/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    throw new ApiError(400, "Date must be in YYYY-MM-DD format.");
  }

  const monthDay = dateParam.slice(5);
  const allEvents = await CalendarEvent.find({ userId }).sort({
    date: 1,
    createdAt: 1,
  });

  const matching = allEvents.filter(
    (ev) => ev.date === dateParam || (ev.isYearly && ev.date.slice(5) === monthDay)
  );

  res.status(200).json({
    success: true,
    data: matching.map(serializeCalendarEvent),
  });
}

export async function getEventById(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const event = await CalendarEvent.findOne({ _id: req.params.id, userId });
  if (!event) {
    throw new ApiError(404, "Calendar event not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeCalendarEvent(event),
  });
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const updates: Record<string, unknown> = {};
  const { title, description, notes, date, time, category, isYearly } =
    req.body;

  if (title !== undefined) updates.title = title;
  if (description !== undefined || notes !== undefined) {
    updates.description = description ?? notes;
  }
  if (date !== undefined) updates.date = date;
  if (time !== undefined) updates.time = time;
  if (category !== undefined) updates.category = category;
  if (isYearly !== undefined) updates.isYearly = isYearly;

  const event = await CalendarEvent.findOneAndUpdate(
    { _id: req.params.id, userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!event) {
    throw new ApiError(404, "Calendar event not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeCalendarEvent(event),
  });
}

export async function deleteEvent(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const event = await CalendarEvent.findOneAndDelete({
    _id: req.params.id,
    userId,
  });

  if (!event) {
    throw new ApiError(404, "Calendar event not found.");
  }

  res.status(200).json({
    success: true,
    message: "Calendar event deleted successfully.",
    data: { id: event._id.toString() },
  });
}
