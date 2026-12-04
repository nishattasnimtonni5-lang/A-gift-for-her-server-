import { ICalendarEvent } from "../models/CalendarEvent";
import { IJournalEntry } from "../models/JournalEntry";
import { IMemory } from "../models/Memory";
import { IStudySession } from "../models/StudySession";
import { ITask } from "../models/Task";
import { IUserSettings } from "../models/UserSettings";
import { IWishlistItem } from "../models/WishlistItem";

export function serializeTask(task: ITask) {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description ?? "",
    notes: task.description ?? "",
    category: task.category,
    priority: task.priority,
    dueDate: task.dueDate,
    completed: Boolean(task.completed),
    createdAt: task.createdAt.toISOString().slice(0, 10),
  };
}

export function serializeJournalEntry(entry: IJournalEntry) {
  return {
    id: entry._id.toString(),
    title: entry.title,
    content: entry.content,
    mood: entry.mood,
    date: entry.date,
    tags: entry.tags ?? [],
    createdAt: entry.createdAt.toISOString().slice(0, 10),
    updatedAt: entry.updatedAt.toISOString().slice(0, 10),
  };
}

export function serializeMemory(memory: IMemory) {
  return {
    id: memory._id.toString(),
    title: memory.title,
    description: memory.description ?? "",
    imageUrl: memory.imageUrl,
    imageDataUrl: memory.imageUrl,
    date: memory.date,
    favorite: Boolean(memory.favorite),
    createdAt: memory.createdAt.toISOString().slice(0, 10),
  };
}

export function serializeWishlistItem(item: IWishlistItem) {
  return {
    id: item._id.toString(),
    title: item.title,
    description: item.description ?? "",
    term: item.term,
    category: item.category,
    completed: Boolean(item.completed),
    createdAt: item.createdAt.toISOString().slice(0, 10),
  };
}

export function serializeCalendarEvent(ev: ICalendarEvent) {
  return {
    id: ev._id.toString(),
    title: ev.title,
    description: ev.description ?? "",
    notes: ev.description || undefined,
    date: ev.date,
    time: ev.time || undefined,
    category: ev.category,
    isYearly: Boolean(ev.isYearly),
    createdAt: ev.createdAt.toISOString().slice(0, 10),
  };
}

export function serializeStudySession(session: IStudySession) {
  return {
    id: session._id.toString(),
    subject: session.subject,
    subjectId: session.subjectId ?? null,
    duration: session.duration,
    sessionType: session.sessionType,
    completedAt: session.completedAt.toISOString(),
  };
}

export function serializeUserSettings(settings: IUserSettings) {
  const prefs = settings.preferences;
  return {
    displayName: settings.displayName,
    theme: settings.theme,
    tagline: prefs.tagline,
    birthdayDate: prefs.birthdayDate,
    themePalette: prefs.themePalette,
    colorMode: prefs.colorMode,
    soundEnabled: Boolean(prefs.soundEnabled),
    siblingLetter: prefs.siblingLetter,
    siblingSignature: prefs.siblingSignature,
    claimedCoupons: prefs.claimedCoupons ?? [],
  };
}
