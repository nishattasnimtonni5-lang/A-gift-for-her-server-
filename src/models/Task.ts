import mongoose, { Document, Schema, Types } from "mongoose";
import { isValidDateKey } from "../utils/date";

export type TaskPriority = "low" | "medium" | "high";
export type TaskCategory =
  | "Personal"
  | "Study"
  | "Health"
  | "Creative"
  | "Errands";

export interface ITask extends Document {
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  dueDate: string;
  completed: boolean;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: ["Personal", "Study", "Health", "Creative", "Errands"],
      default: "Personal",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    dueDate: {
      type: String,
      required: true,
      validate: {
        validator: isValidDateKey,
        message: "Date must be a valid calendar date in YYYY-MM-DD format",
      },
    },
    completed: {
      type: Boolean,
      default: false,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "tasks",
  }
);

taskSchema.index({ userId: 1, dueDate: 1 });

export const Task = mongoose.model<ITask>("Task", taskSchema);
