import { z } from "zod";
import { isValidDateKey } from "../utils/date";

const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine(isValidDateKey, "Date must be a valid calendar date");

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required").max(150),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(200),
  description: z.string().trim().max(2000).optional(),
  notes: z.string().trim().max(2000).optional(),
  category: z.enum(["Personal", "Study", "Health", "Creative", "Errands"]),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  dueDate: dateKeySchema,
  completed: z.boolean().optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const createHabitSchema = z.object({
  name: z.string().trim().min(1, "Habit name is required").max(150),
  description: z.string().trim().max(500).optional(),
  frequency: z.enum(["daily", "weekly"]).default("daily"),
  emoji: z.string().trim().min(1).max(16).default("🌸"),
  color: z.enum(["pink", "lavender", "peach", "mint"]).default("pink"),
  targetPerWeek: z.number().int().min(1).max(7).default(5),
});

export const updateHabitSchema = createHabitSchema.partial();

export const toggleHabitCompletionSchema = z.object({
  date: dateKeySchema,
  completed: z.boolean().optional(),
});

export const createJournalSchema = z.object({
  title: z.string().trim().min(1, "Entry title is required").max(200),
  content: z.string().trim().min(1, "Diary content is required").max(20000),
  mood: z.enum([
    "happy",
    "grateful",
    "dreamy",
    "calm",
    "inspired",
    "tired",
    "excited",
    "reflective",
  ]),
  date: dateKeySchema,
  tags: z.array(z.string().trim().max(40)).max(20).default([]),
});

export const updateJournalSchema = createJournalSchema.partial();

export const createMemorySchema = z.object({
  title: z.string().trim().min(1, "Memory title is required").max(200),
  description: z.string().trim().max(2000).optional().default(""),
  imageUrl: z.string().trim().min(1, "Image URL is required").max(2000).optional(),
  imageDataUrl: z.string().trim().min(1).max(2000).optional(),
  imagePublicId: z.string().trim().max(500).optional(),
  date: dateKeySchema,
  favorite: z.boolean().optional().default(false),
});

export const updateMemorySchema = createMemorySchema.partial();

export const createWishlistSchema = z.object({
  title: z.string().trim().min(1, "Wish title is required").max(200),
  description: z.string().trim().max(1000).optional().default(""),
  term: z.enum(["short-term", "long-term"]).default("short-term"),
  category: z.enum([
    "Travel",
    "Self-Care",
    "Creative",
    "Milestones",
    "Little Joys",
  ]),
  completed: z.boolean().optional(),
});

export const updateWishlistSchema = createWishlistSchema.partial();

export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Event title is required").max(200),
  description: z.string().trim().max(1000).optional(),
  notes: z.string().trim().max(1000).optional(),
  date: dateKeySchema,
  time: z.string().trim().max(20).optional().default(""),
  category: z.enum([
    "Birthday",
    "Special Date",
    "Study",
    "Hangout",
    "Reminder",
  ]),
  isYearly: z.boolean().optional().default(false),
});

export const updateEventSchema = createEventSchema.partial();

export const createStudySessionSchema = z.object({
  subject: z.string().trim().min(1).max(150).optional(),
  subjectId: z.string().trim().nullable().optional(),
  duration: z.number().int().min(1).max(1440),
  sessionType: z.enum(["pomodoro", "manual"]).optional().default("pomodoro"),
  completedAt: z.string().datetime().optional(),
});

export const updateStudyDurationsSchema = z.object({
  focusMinutes: z.number().int().min(1).max(120),
  shortBreakMinutes: z.number().int().min(1).max(60),
  longBreakMinutes: z.number().int().min(1).max(90),
});

export const createStudySubjectSchema = z.object({
  name: z.string().trim().min(1, "Subject name is required").max(150),
  color: z.enum(["pink", "lavender", "peach", "mint", "sky"]).default("pink"),
  targetMinutes: z.number().int().min(15).max(5000).default(180),
  completedMinutes: z.number().int().min(0).max(50000).optional().default(0),
});

export const updateStudySubjectSchema = createStudySubjectSchema.partial();

export const createStudyGoalSchema = z.object({
  title: z.string().trim().min(1, "Goal title is required").max(200),
});

export const updateSettingsSchema = z.object({
  displayName: z.string().trim().min(1).max(100).optional(),
  theme: z.string().trim().max(50).optional(),
  tagline: z.string().trim().max(300).optional(),
  birthdayDate: z.string().trim().max(20).optional(),
  themePalette: z.enum(["sakura", "peach", "lilac", "mint"]).optional(),
  colorMode: z.enum(["light", "dark"]).optional(),
  soundEnabled: z.boolean().optional(),
  siblingLetter: z.string().max(10000).optional(),
  siblingSignature: z.string().max(200).optional(),
  claimedCoupons: z.array(z.string()).optional(),
  preferences: z
    .object({
      tagline: z.string().trim().max(300).optional(),
      birthdayDate: z.string().trim().max(20).optional(),
      themePalette: z.enum(["sakura", "peach", "lilac", "mint"]).optional(),
      colorMode: z.enum(["light", "dark"]).optional(),
      soundEnabled: z.boolean().optional(),
      siblingLetter: z.string().max(10000).optional(),
      siblingSignature: z.string().max(200).optional(),
      claimedCoupons: z.array(z.string()).optional(),
    })
    .optional(),
});
