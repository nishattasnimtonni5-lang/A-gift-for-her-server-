import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Types } from "mongoose";
import { env } from "../config/env";
import { CalendarEvent } from "../models/CalendarEvent";
import { Habit } from "../models/Habit";
import { HabitCompletion } from "../models/HabitCompletion";
import { JournalEntry } from "../models/JournalEntry";
import { Memory } from "../models/Memory";
import { StudySession } from "../models/StudySession";
import { Task } from "../models/Task";
import { IUser, User } from "../models/User";
import { UserSettings } from "../models/UserSettings";
import { WishlistItem } from "../models/WishlistItem";
import { addDaysToKey, getTodayKey } from "../utils/date";
import { ensureSeedMemoryAssets } from "./upload.service";

export async function ensureDefaultUser(): Promise<IUser> {
  let user = await User.findOne({ isDefault: true });
  if (!user) {
    user = await User.findOne({ email: env.defaultUserEmail.toLowerCase() });
  }
  if (!user) {
    const randomPassword = crypto.randomBytes(24).toString("hex");
    const hashedPassword = await bcrypt.hash(randomPassword, 12);
    user = await User.create({
      name: env.defaultUserName,
      email: env.defaultUserEmail.toLowerCase(),
      password: hashedPassword,
      isDefault: true,
    });
  }
  return user;
}

export async function seedStarterWorldForUser(
  userId: Types.ObjectId,
  forceReset: boolean = false
): Promise<void> {
  ensureSeedMemoryAssets();

  const existingSettings = await UserSettings.findOne({ userId });
  if (existingSettings && !forceReset) {
    return;
  }

  if (forceReset) {
    await Promise.all([
      Task.deleteMany({ userId }),
      Habit.deleteMany({ userId }),
      HabitCompletion.deleteMany({ userId }),
      JournalEntry.deleteMany({ userId }),
      Memory.deleteMany({ userId }),
      WishlistItem.deleteMany({ userId }),
      CalendarEvent.deleteMany({ userId }),
      StudySession.deleteMany({ userId }),
      UserSettings.deleteMany({ userId }),
    ]);
  }

  const todayKey = getTodayKey();
  const yesterday = addDaysToKey(todayKey, -1);
  const twoDaysAgo = addDaysToKey(todayKey, -2);
  const threeDaysAgo = addDaysToKey(todayKey, -3);
  const tomorrow = addDaysToKey(todayKey, 1);
  const nextWeek = addDaysToKey(todayKey, 5);
  const inTenDays = addDaysToKey(todayKey, 10);

  await Task.insertMany([
    {
      title: "Morning skincare & warm cup of tea",
      description: "Take 15 unhurried minutes before starting the day.",
      priority: "medium",
      category: "Health",
      dueDate: todayKey,
      completed: true,
      userId,
    },
    {
      title: "Review notes for upcoming chapter",
      description: "Highlight key formulas and make flashcards.",
      priority: "high",
      category: "Study",
      dueDate: todayKey,
      completed: false,
      userId,
    },
    {
      title: "Write a little birthday wish in My Journal",
      description: "Capture how today feels!",
      priority: "low",
      category: "Personal",
      dueDate: todayKey,
      completed: false,
      userId,
    },
    {
      title: "Organize pastel stationery & desk corner",
      description: "Fresh pens, fairy lights on.",
      priority: "medium",
      category: "Creative",
      dueDate: tomorrow,
      completed: false,
      userId,
    },
  ]);

  const createdHabits = await Habit.insertMany([
    {
      name: "Drink 8 glasses of water",
      description: "Stay hydrated and glowing all day.",
      frequency: "daily",
      emoji: "💧",
      color: "mint",
      targetPerWeek: 7,
      userId,
    },
    {
      name: "Read 15 pages for fun",
      description: "Unwind with a cozy book.",
      frequency: "daily",
      emoji: "📖",
      color: "lavender",
      targetPerWeek: 5,
      userId,
    },
    {
      name: "Evening gratitude note",
      description: "Reflect on three tiny wins.",
      frequency: "daily",
      emoji: "🌸",
      color: "pink",
      targetPerWeek: 7,
      userId,
    },
    {
      name: "Gentle stretch or walk",
      description: "Move with kindness.",
      frequency: "daily",
      emoji: "🦋",
      color: "peach",
      targetPerWeek: 5,
      userId,
    },
  ]);

  const habitDates = [
    [threeDaysAgo, twoDaysAgo, yesterday],
    [twoDaysAgo, yesterday, todayKey],
    [threeDaysAgo, yesterday],
    [yesterday],
  ];

  const completionDocs: {
    habitId: Types.ObjectId;
    userId: Types.ObjectId;
    date: string;
    completed: boolean;
  }[] = [];

  createdHabits.forEach((h, idx) => {
    for (const date of habitDates[idx] ?? []) {
      completionDocs.push({
        habitId: h._id,
        userId,
        date,
        completed: true,
      });
    }
  });
  if (completionDocs.length > 0) {
    await HabitCompletion.insertMany(completionDocs);
  }

  await JournalEntry.insertMany([
    {
      title: "A Little Sanctuary Just for Me",
      date: todayKey,
      mood: "grateful",
      content:
        "Opened my birthday gift today and found this cozy corner made just for my thoughts, plans, and dreams. Feeling extra loved and excited to fill these pages with tiny moments that matter.",
      tags: ["birthday", "grateful", "new-beginnings"],
      userId,
    },
    {
      title: "Soft Rain & Lavender Tea",
      date: twoDaysAgo,
      mood: "calm",
      content:
        "Spent the evening listening to rain tapping on the window while sketching in my notebook. Sometimes slowing down is the nicest thing you can gift yourself.",
      tags: ["cozy", "evening"],
      userId,
    },
  ]);

  await Memory.insertMany([
    {
      title: "Golden Hour Giggles",
      description:
        "That unforgettable evening walk with ice cream, endless jokes, and cotton-candy skies.",
      date: twoDaysAgo,
      imageUrl: "/uploads/seed/mem-1.svg",
      favorite: true,
      userId,
    },
    {
      title: "Cozy Sibling Movie Night",
      description:
        "Blanket fort, popcorn bowls, and laughing way too hard at the same scene twice.",
      date: threeDaysAgo,
      imageUrl: "/uploads/seed/mem-2.svg",
      favorite: true,
      userId,
    },
    {
      title: "Birthday Sparkle Day",
      description:
        "Celebrating another year of your kindness, laughter, and shining heart.",
      date: todayKey,
      imageUrl: "/uploads/seed/mem-3.svg",
      favorite: true,
      userId,
    },
  ]);

  await WishlistItem.insertMany([
    {
      title: "Start a Polaroid scrapbook album",
      description: "Print favorite photos and decorate with pastel stickers.",
      term: "short-term",
      category: "Creative",
      completed: false,
      userId,
    },
    {
      title: "Bake homemade strawberry cupcakes",
      description: "With swirled pink buttercream frosting!",
      term: "short-term",
      category: "Little Joys",
      completed: true,
      userId,
    },
    {
      title: "Visit a dreamy cherry blossom garden",
      description: "Take a spring trip and capture every pink petal.",
      term: "long-term",
      category: "Travel",
      completed: false,
      userId,
    },
    {
      title: "Master a creative skill I'm proud of",
      description: "Keep practicing a little bit every week.",
      term: "long-term",
      category: "Milestones",
      completed: false,
      userId,
    },
  ]);

  await CalendarEvent.insertMany([
    {
      title: "Chumki's Birthday Celebration!",
      date: todayKey,
      time: "19:00",
      category: "Birthday",
      description: "Cake, fairy lights, wishes, and family smiles.",
      isYearly: true,
      userId,
    },
    {
      title: "Cozy Café & Bookstore Date",
      date: nextWeek,
      time: "16:30",
      category: "Hangout",
      description: "Pick out a new novel and iced vanilla latte.",
      isYearly: false,
      userId,
    },
    {
      title: "Monthly Goal Check-in",
      date: inTenDays,
      time: "10:00",
      category: "Reminder",
      description: "Review habits, study wins, and new dreams.",
      isYearly: false,
      userId,
    },
  ]);

  const now = new Date();
  const yesterdayDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  await StudySession.insertMany([
    {
      subject: "Literature & Writing",
      subjectId: "subj-1",
      duration: 25,
      sessionType: "pomodoro",
      completedAt: now,
      userId,
    },
    {
      subject: "Mathematics",
      subjectId: "subj-2",
      duration: 25,
      sessionType: "pomodoro",
      completedAt: now,
      userId,
    },
    {
      subject: "Literature & Writing",
      subjectId: "subj-1",
      duration: 85,
      sessionType: "manual",
      completedAt: yesterdayDate,
      userId,
    },
    {
      subject: "Mathematics",
      subjectId: "subj-2",
      duration: 70,
      sessionType: "manual",
      completedAt: yesterdayDate,
      userId,
    },
    {
      subject: "Science & Discovery",
      subjectId: "subj-3",
      duration: 75,
      sessionType: "manual",
      completedAt: yesterdayDate,
      userId,
    },
  ]);

  await UserSettings.create({
    displayName: env.defaultUserName,
    theme: "sakura-light",
    userId,
    preferences: {
      tagline: "Dream big, sparkle gently, and treasure every tiny moment.",
      birthdayDate: todayKey,
      themePalette: "sakura",
      colorMode: "light",
      soundEnabled: true,
      siblingLetter:
        "Dearest Chumki,\n\nHappy Birthday to the sweetest sister in the whole world! Watching you grow, smile, chase your dreams, and bring warmth into everyone's life is the greatest joy.\n\nI made this little digital sanctuary just for you—a cozy corner where you can plan your days, celebrate your habits, focus in your study room, tuck away your diary thoughts, and save all your favorite memories.\n\nNo matter how busy life gets, never forget how deeply loved, capable, and special you are. May this new year bring you gentle mornings, proud achievements, endless laughter, and every wish your heart holds.\n\nAlways cheering for you,",
      siblingSignature: "With all my love, your sibling 💕",
      claimedCoupons: [],
      study: {
        focusMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        activeSubjectId: "subj-1",
        subjects: [
          {
            id: "subj-1",
            name: "Literature & Writing",
            color: "pink",
            targetMinutes: 180,
            completedMinutes: 110,
          },
          {
            id: "subj-2",
            name: "Mathematics",
            color: "lavender",
            targetMinutes: 200,
            completedMinutes: 95,
          },
          {
            id: "subj-3",
            name: "Science & Discovery",
            color: "mint",
            targetMinutes: 150,
            completedMinutes: 75,
          },
        ],
        goals: [
          {
            id: "sgoal-1",
            title: "Complete 2 Pomodoro focus blocks",
            completed: true,
          },
          {
            id: "sgoal-2",
            title: "Summarize today's key topic cleanly",
            completed: false,
          },
        ],
      },
    },
  });
}
