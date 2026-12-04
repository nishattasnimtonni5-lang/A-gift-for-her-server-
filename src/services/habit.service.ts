import { Types } from "mongoose";
import { Habit, IHabit } from "../models/Habit";
import { HabitCompletion } from "../models/HabitCompletion";
import {
  calculateHabitStreaks,
  getLastNDaysKeys,
  getTodayKey,
} from "../utils/date";

export interface SerializedHabit {
  id: string;
  name: string;
  description: string;
  frequency: "daily" | "weekly";
  emoji: string;
  color: "pink" | "lavender" | "peach" | "mint";
  targetPerWeek: number;
  completedDates: string[];
  currentStreak: number;
  longestStreak: number;
  weeklyCompletedCount: number;
  weeklyProgressPercent: number;
  createdAt: string;
}

export function serializeHabitWithCompletions(
  habit: IHabit,
  completedDates: string[],
  todayKey: string = getTodayKey()
): SerializedHabit {
  const uniqueDates = Array.from(new Set(completedDates)).sort();
  const { currentStreak, longestStreak } = calculateHabitStreaks(
    uniqueDates,
    todayKey
  );
  const weekDays = getLastNDaysKeys(7, todayKey);
  const weeklyCompletedCount = weekDays.filter((d) =>
    uniqueDates.includes(d)
  ).length;
  const target = Math.max(1, habit.targetPerWeek || 5);
  const weeklyProgressPercent = Math.min(
    100,
    Math.round((weeklyCompletedCount / target) * 100)
  );

  return {
    id: habit._id.toString(),
    name: habit.name,
    description: habit.description ?? "",
    frequency: habit.frequency ?? "daily",
    emoji: habit.emoji ?? "🌸",
    color: habit.color ?? "pink",
    targetPerWeek: target,
    completedDates: uniqueDates,
    currentStreak,
    longestStreak,
    weeklyCompletedCount,
    weeklyProgressPercent,
    createdAt: habit.createdAt.toISOString().slice(0, 10),
  };
}

export async function getHabitsWithCompletions(
  userId: Types.ObjectId,
  todayKey: string = getTodayKey()
): Promise<SerializedHabit[]> {
  const [habits, completions] = await Promise.all([
    Habit.find({ userId }).sort({ createdAt: 1 }),
    HabitCompletion.find({ userId, completed: true }).sort({ date: 1 }),
  ]);

  const byHabit = new Map<string, string[]>();
  for (const c of completions) {
    const key = c.habitId.toString();
    const list = byHabit.get(key) ?? [];
    list.push(c.date);
    byHabit.set(key, list);
  }

  return habits.map((h) =>
    serializeHabitWithCompletions(
      h,
      byHabit.get(h._id.toString()) ?? [],
      todayKey
    )
  );
}
