import { Request, Response } from "express";
import { getRequestUserId } from "../middleware/auth.middleware";
import { Task } from "../models/Task";
import { ApiError } from "../utils/ApiError";
import { serializeTask } from "../utils/serializers";

export async function createTask(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const { title, description, notes, category, priority, dueDate, completed } =
    req.body;

  const task = await Task.create({
    title,
    description: description ?? notes ?? "",
    category,
    priority,
    dueDate,
    completed: Boolean(completed),
    userId,
  });

  res.status(201).json({
    success: true,
    data: serializeTask(task),
  });
}

export async function getTasks(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const { completed, category, priority, dueDate, search } = req.query;

  const filter: Record<string, unknown> = { userId };
  if (completed === "true") filter.completed = true;
  if (completed === "false") filter.completed = false;
  if (typeof category === "string" && category !== "All") {
    filter.category = category;
  }
  if (typeof priority === "string") filter.priority = priority;
  if (typeof dueDate === "string") filter.dueDate = dueDate;
  if (typeof search === "string" && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    data: tasks.map(serializeTask),
  });
}

export async function getTaskById(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const task = await Task.findOne({ _id: req.params.id, userId });
  if (!task) {
    throw new ApiError(404, "Task not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeTask(task),
  });
}

export async function updateTask(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const updates: Record<string, unknown> = {};
  const { title, description, notes, category, priority, dueDate, completed } =
    req.body;

  if (title !== undefined) updates.title = title;
  if (description !== undefined || notes !== undefined) {
    updates.description = description ?? notes;
  }
  if (category !== undefined) updates.category = category;
  if (priority !== undefined) updates.priority = priority;
  if (dueDate !== undefined) updates.dueDate = dueDate;
  if (completed !== undefined) updates.completed = completed;

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, userId },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!task) {
    throw new ApiError(404, "Task not found.");
  }

  res.status(200).json({
    success: true,
    data: serializeTask(task),
  });
}

export async function toggleTask(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const task = await Task.findOne({ _id: req.params.id, userId });
  if (!task) {
    throw new ApiError(404, "Task not found.");
  }

  const explicit =
    typeof req.body?.completed === "boolean" ? req.body.completed : undefined;
  task.completed = explicit !== undefined ? explicit : !task.completed;
  await task.save();

  res.status(200).json({
    success: true,
    data: serializeTask(task),
  });
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
  const userId = getRequestUserId(req);
  const task = await Task.findOneAndDelete({ _id: req.params.id, userId });
  if (!task) {
    throw new ApiError(404, "Task not found.");
  }

  res.status(200).json({
    success: true,
    message: "Task deleted successfully.",
    data: { id: task._id.toString() },
  });
}
