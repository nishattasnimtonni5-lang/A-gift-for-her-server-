import mongoose, { Document, Schema, Types } from "mongoose";
import { isValidDateKey } from "../utils/date";

export type EventCategory =
  | "Birthday"
  | "Special Date"
  | "Study"
  | "Hangout"
  | "Reminder";

export interface ICalendarEvent extends Document {
  title: string;
  description: string;
  date: string;
  time: string;
  category: EventCategory;
  isYearly: boolean;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const calendarEventSchema = new Schema<ICalendarEvent>(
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
      maxlength: 1000,
    },
    date: {
      type: String,
      required: true,
      validate: {
        validator: isValidDateKey,
        message: "Date must be a valid calendar date in YYYY-MM-DD format",
      },
    },
    time: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      enum: ["Birthday", "Special Date", "Study", "Hangout", "Reminder"],
      default: "Special Date",
    },
    isYearly: {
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
    collection: "calendarevents",
  }
);

calendarEventSchema.index({ userId: 1, date: 1 });

export const CalendarEvent = mongoose.model<ICalendarEvent>(
  "CalendarEvent",
  calendarEventSchema
);
