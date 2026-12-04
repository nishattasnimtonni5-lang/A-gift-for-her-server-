import { Request, Response } from "express";
import { getRequestUserId } from "../middleware/auth.middleware";
import { Habit } from "../models/Habit";
import { HabitCompletion } from "../models/HabitCompletion";
import {
  getHabitsWithCompletions,
  serializeHabitWithCompletions,
} from "../services/habit.service";
import { ApiError } from "../utils/ApiError";
import { calculateHabitStreaks, getLastNDaysKeys, getTodayKey } from "../utils/date";

export async function createHabit(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const { name, description, frequency, emoji, color, targetPerWeek } =
    req.body;

  const habit = await Habit.create({
    name,
    description: description ?? "",
    frequency: frequency ?? "daily",
    emoji: emoji ?? "🌸",
    color: color ?? "pink",
    targetPerWeek: targetPerWeek ?? 5,
    userId,
  });

  res.status(201).json({
    success: true,
    data: serializeHabitWithCompletions(habit, []),
  });
}

export async function getHabits(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const habits = await getHabitsWithCompletions(userId);
  res.status(200).json({
    success: true,
    data: habits,
  });
}

export async function getHabitById(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const habit = await Habit.findOne({ _id: req.params.id, userId });
  if (!habit) {
    throw new ApiError(404, "Habit not found.");
  }

  const completions = await HabitCompletion.find({
    habitId: habit._id,
    userId,
    completed: true,
  }).sort({ date: 1 });

  res.status(200).json({
    success: true,
    data: serializeHabitWithCompletions(
      habit,
      completions.map((c) => c.date)
    ),
  });
}

export async function updateHabit(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const habit = await Habit.findOneAndUpdate(
    { _id: req.params.id, userId },
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!habit) {
    throw new ApiError(404, "Habit not found.");
  }

  const completions = await HabitCompletion.find({
    habitId: habit._id,
    userId,
    completed: true,
  });

  res.status(200).json({
    success: true,
    data: serializeHabitWithCompletions(
      habit,
      completions.map((c) => c.date)
    ),
  });
}

export async function deleteHabit(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId });
  if (!habit) {
    throw new ApiError(404, "Habit not found.");
  }

  await HabitCompletion.deleteMany({ habitId: habit._id, userId });

  res.status(200).json({
    success: true,
    message: "Habit deleted successfully.",
    data: { id: habit._id.toString() },
  });
}

export async function toggleHabitCompletion(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const habit = await Habit.findOne({ _id: req.params.id, userId });
  if (!habit) {
    throw new ApiError(404, "Habit not found.");
  }

  const { date, completed } = req.body as {
    date: string;
    completed?: boolean;
  };

  const existing = await HabitCompletion.findOne({
    habitId: habit._id,
    userId,
    date,
  });

  let isCompleted: boolean;
  if (completed !== undefined) {
    isCompleted = completed;
  } else {
    isCompleted = !(existing && existing.completed);
  }

  if (isCompleted) {
    await HabitCompletion.findOneAndUpdate(
      { habitId: habit._id, userId, date },
      { $set: { completed: true } },
      { upsert: true, new: true }
    );
  } else {
    await HabitCompletion.deleteOne({ habitId: habit._id, userId, date });
  }

  const completions = await HabitCompletion.find({
    habitId: habit._id,
    userId,
    completed: true,
  }).sort({ date: 1 });

  res.status(200).json({
    success: true,
    data: serializeHabitWithCompletions(
      habit,
      completions.map((c) => c.date)
    ),
  });
}

export async function getHabitCompletionHistory(
  req: Request,
  res: Response
): Promise<void> {
  const userId = getRequestUserId(req);
  const habit = await Habit.findOne({ _id: req.params.id, userId });
  if (!habit) {
    throw new ApiError(404, "Habit not found.");
  }

  const completions = await HabitCompletion.find({
    habitId: habit._id,
    userId,
    completed: true,
  }).sort({ date: -1 });

  const todayKey = getTodayKey();
  const dates = completions.map((c) => c.date);
  const { currentStreak, longestStreak } = calculateHabitStreaks(
    dates,
    todayKey
  );
  const weekDays = getLastNDaysKeys(7, todayKey);
  const weeklyCompletedCount = weekDays.filter((d) => dates.includes(d)).length;
  const target = Math.max(1, habit.targetPerWeek || 5);

  res.status(200).json({
    success: true,
    data: {
      habitId: habit._id.toString(),
      habitName: habit.name,
      completedDates: dates,
      history: completions.map((c) => ({
        id: c._id.toString(),
        date: c.date,
        completed: c.completed,
      })),
      stats: {
        currentStreak,
        longestStreak,
        totalCompletions: dates.length,
        weeklyCompletedCount,
        weeklyTarget: target,
        weeklyProgressPercent: Math.min(
          100,
          Math.round((weeklyCompletedCount / target) * 100)
        ),
      },
    },
  });
}
