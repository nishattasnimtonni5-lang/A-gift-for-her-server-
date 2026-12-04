import mongoose, { Document, Schema, Types } from "mongoose";

export type HabitColor = "pink" | "lavender" | "peach" | "mint";
export type HabitFrequency = "daily" | "weekly";

export interface IHabit extends Document {
  name: string;
  description: string;
  frequency: HabitFrequency;
  emoji: string;
  color: HabitColor;
  targetPerWeek: number;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const habitSchema = new Schema<IHabit>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    frequency: {
      type: String,
      enum: ["daily", "weekly"],
      default: "daily",
    },
    emoji: {
      type: String,
      default: "🌸",
      maxlength: 16,
    },
    color: {
      type: String,
      enum: ["pink", "lavender", "peach", "mint"],
      default: "pink",
    },
    targetPerWeek: {
      type: Number,
      default: 5,
      min: 1,
      max: 7,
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
    collection: "habits",
  }
);

export const Habit = mongoose.model<IHabit>("Habit", habitSchema);
