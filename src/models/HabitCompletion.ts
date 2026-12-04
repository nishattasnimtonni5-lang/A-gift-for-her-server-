import mongoose, { Document, Schema, Types } from "mongoose";
import { isValidDateKey } from "../utils/date";

export interface IHabitCompletion extends Document {
  habitId: Types.ObjectId;
  userId: Types.ObjectId;
  date: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const habitCompletionSchema = new Schema<IHabitCompletion>(
  {
    habitId: {
      type: Schema.Types.ObjectId,
      ref: "Habit",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      validate: {
        validator: isValidDateKey,
        message: "Date must be a valid calendar date in YYYY-MM-DD format",
      },
    },
    completed: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "habitcompletions",
  }
);

habitCompletionSchema.index(
  { habitId: 1, userId: 1, date: 1 },
  { unique: true }
);

export const HabitCompletion = mongoose.model<IHabitCompletion>(
  "HabitCompletion",
  habitCompletionSchema
);
