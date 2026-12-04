import { Request, Response } from "express";
import { Types } from "mongoose";
import { getRequestUserId } from "../middleware/auth.middleware";
import { CalendarEvent } from "../models/CalendarEvent";
import { Habit } from "../models/Habit";
import { HabitCompletion } from "../models/HabitCompletion";
import { JournalEntry } from "../models/JournalEntry";
import { Memory } from "../models/Memory";
import { StudySession } from "../models/StudySession";
import { Task } from "../models/Task";
import { UserSettings } from "../models/UserSettings";
import { WishlistItem } from "../models/WishlistItem";
import { getHabitsWithCompletions } from "../services/habit.service";
import { seedStarterWorldForUser } from "../services/seed.service";
import { ApiError } from "../utils/ApiError";
import { getTodayKey } from "../utils/date";
import {
  serializeCalendarEvent,
  serializeJournalEntry,
  serializeMemory,
  serializeTask,
  serializeUserSettings,
  serializeWishlistItem,
} from "../utils/serializers";

async function buildWorldPayload(userId: Types.ObjectId) {
  const todayKey = getTodayKey();
  const [
    tasks,
    habits,
    journal,
    memories,
    wishlist,
    events,
    settingsDoc,
    studySessions,
  ] = await Promise.all([
    Task.find({ userId }).sort({ createdAt: -1 }),
    getHabitsWithCompletions(userId, todayKey),
    JournalEntry.find({ userId }).sort({ date: -1, createdAt: -1 }),
    Memory.find({ userId }).sort({ date: -1, createdAt: -1 }),
    WishlistItem.find({ userId }).sort({ createdAt: -1 }),
    CalendarEvent.find({ userId }).sort({ date: 1, createdAt: 1 }),
    UserSettings.findOne({ userId }),
    StudySession.find({ userId }).sort({ completedAt: -1 }),
  ]);

  if (!settingsDoc) {
    throw new ApiError(404, "User settings not found.");
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const pomodoroSessions = studySessions.filter(
    (s) => s.sessionType === "pomodoro"
  );
  const sessionsCompletedToday = pomodoroSessions.filter(
    (s) => s.completedAt >= startOfToday
  ).length;
  const totalSessionsAllTime = pomodoroSessions.length;

  const studyPref = settingsDoc.preferences.study;

  return {
    tasks: tasks.map(serializeTask),
    habits,
    study: {
      focusMinutes: studyPref.focusMinutes,
      shortBreakMinutes: studyPref.shortBreakMinutes,
      longBreakMinutes: studyPref.longBreakMinutes,
      sessionsCompletedToday,
      lastSessionDate: todayKey,
      totalSessionsAllTime,
      activeSubjectId: studyPref.activeSubjectId ?? null,
      subjects: studyPref.subjects,
      goals: studyPref.goals,
    },
    journal: journal.map(serializeJournalEntry),
    memories: memories.map(serializeMemory),
    wishlist: wishlist.map(serializeWishlistItem),
    events: events.map(serializeCalendarEvent),
    settings: serializeUserSettings(settingsDoc),
  };
}

export async function getWorld(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const world = await buildWorldPayload(userId);
  res.status(200).json({
    success: true,
    data: world,
  });
}

export async function resetWorld(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  await seedStarterWorldForUser(userId, true);
  const world = await buildWorldPayload(userId);
  res.status(200).json({
    success: true,
    message: "Restored to starter gift state.",
    data: world,
  });
}

export async function importWorld(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const body = req.body as Record<string, unknown>;

  if (!body || !Array.isArray(body.tasks) || !body.settings) {
    throw new ApiError(400, "Invalid backup payload format.");
  }

  const todayKey = getTodayKey();

  await Promise.all([
    Task.deleteMany({ userId }),
    Habit.deleteMany({ userId }),
    HabitCompletion.deleteMany({ userId }),
    JournalEntry.deleteMany({ userId }),
    Memory.deleteMany({ userId }),
    WishlistItem.deleteMany({ userId }),
    CalendarEvent.deleteMany({ userId }),
    StudySession.deleteMany({ userId }),
  ]);

  const tasks = Array.isArray(body.tasks) ? body.tasks : [];
  if (tasks.length > 0) {
    await Task.insertMany(
      tasks.map((t: Record<string, unknown>) => ({
        title: String(t.title || "Untitled Task"),
        description: String(t.notes ?? t.description ?? ""),
        category: t.category || "Personal",
        priority: t.priority || "medium",
        dueDate: String(t.dueDate || todayKey),
        completed: Boolean(t.completed),
        userId,
      }))
    );
  }

  const habits = Array.isArray(body.habits) ? body.habits : [];
  for (const h of habits as Record<string, unknown>[]) {
    const habitDoc = await Habit.create({
      name: String(h.name || "Habit"),
      description: String(h.description || ""),
      frequency: h.frequency === "weekly" ? "weekly" : "daily",
      emoji: String(h.emoji || "🌸"),
      color: h.color || "pink",
      targetPerWeek: Number(h.targetPerWeek || 5),
      userId,
    });
    const dates = Array.isArray(h.completedDates) ? h.completedDates : [];
    if (dates.length > 0) {
      await HabitCompletion.insertMany(
        dates.map((d) => ({
          habitId: habitDoc._id,
          userId,
          date: String(d),
          completed: true,
        }))
      );
    }
  }

  const journal = Array.isArray(body.journal) ? body.journal : [];
  if (journal.length > 0) {
    await JournalEntry.insertMany(
      journal.map((j: Record<string, unknown>) => ({
        title: String(j.title || "Untitled Entry"),
        content: String(j.content || ""),
        mood: j.mood || "grateful",
        date: String(j.date || todayKey),
        tags: Array.isArray(j.tags) ? j.tags.map(String) : [],
        userId,
      }))
    );
  }

  const memories = Array.isArray(body.memories) ? body.memories : [];
  if (memories.length > 0) {
    await Memory.insertMany(
      memories.map((m: Record<string, unknown>) => ({
        title: String(m.title || "Memory"),
        description: String(m.description || ""),
        imageUrl: String(m.imageUrl || m.imageDataUrl || "/uploads/seed/mem-1.svg"),
        date: String(m.date || todayKey),
        favorite: Boolean(m.favorite),
        userId,
      }))
    );
  }

  const wishlist = Array.isArray(body.wishlist) ? body.wishlist : [];
  if (wishlist.length > 0) {
    await WishlistItem.insertMany(
      wishlist.map((w: Record<string, unknown>) => ({
        title: String(w.title || "Wish"),
        description: String(w.description || ""),
        term: w.term === "long-term" ? "long-term" : "short-term",
        category: w.category || "Little Joys",
        completed: Boolean(w.completed),
        userId,
      }))
    );
  }

  const events = Array.isArray(body.events) ? body.events : [];
  if (events.length > 0) {
    await CalendarEvent.insertMany(
      events.map((ev: Record<string, unknown>) => ({
        title: String(ev.title || "Event"),
        description: String(ev.notes ?? ev.description ?? ""),
        date: String(ev.date || todayKey),
        time: String(ev.time || ""),
        category: ev.category || "Special Date",
        isYearly: Boolean(ev.isYearly),
        userId,
      }))
    );
  }

  const settings = body.settings as Record<string, unknown>;
  const study = (body.study || {}) as Record<string, unknown>;

  await UserSettings.findOneAndUpdate(
    { userId },
    {
      displayName: String(settings.displayName || "Chumki"),
      theme: `${settings.themePalette || "sakura"}-${settings.colorMode || "light"}`,
      preferences: {
        tagline: String(settings.tagline || ""),
        birthdayDate: String(settings.birthdayDate || todayKey),
        themePalette: settings.themePalette || "sakura",
        colorMode: settings.colorMode || "light",
        soundEnabled:
          settings.soundEnabled !== undefined ? Boolean(settings.soundEnabled) : true,
        siblingLetter: String(settings.siblingLetter || ""),
        siblingSignature: String(settings.siblingSignature || ""),
        claimedCoupons: Array.isArray(settings.claimedCoupons)
          ? settings.claimedCoupons.map(String)
          : [],
        study: {
          focusMinutes: Number(study.focusMinutes || 25),
          shortBreakMinutes: Number(study.shortBreakMinutes || 5),
          longBreakMinutes: Number(study.longBreakMinutes || 15),
          activeSubjectId:
            typeof study.activeSubjectId === "string"
              ? study.activeSubjectId
              : null,
          subjects: Array.isArray(study.subjects) ? study.subjects : [],
          goals: Array.isArray(study.goals) ? study.goals : [],
        },
      },
    },
    { upsert: true, new: true }
  );

  const world = await buildWorldPayload(userId);
  res.status(200).json({
    success: true,
    message: "Backup imported successfully.",
    data: world,
  });
}
