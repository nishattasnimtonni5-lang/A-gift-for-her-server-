import mongoose, { Document, Schema, Types } from "mongoose";
import { isValidDateKey } from "../utils/date";

export type JournalMood =
  | "happy"
  | "grateful"
  | "dreamy"
  | "calm"
  | "inspired"
  | "tired"
  | "excited"
  | "reflective";

export interface IJournalEntry extends Document {
  title: string;
  content: string;
  mood: JournalMood;
  date: string;
  tags: string[];
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const journalEntrySchema = new Schema<IJournalEntry>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20000,
    },
    mood: {
      type: String,
      enum: [
        "happy",
        "grateful",
        "dreamy",
        "calm",
        "inspired",
        "tired",
        "excited",
        "reflective",
      ],
      default: "grateful",
    },
    date: {
      type: String,
      required: true,
      validate: {
        validator: isValidDateKey,
        message: "Date must be a valid calendar date in YYYY-MM-DD format",
      },
    },
    tags: {
      type: [String],
      default: [],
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
    collection: "journalentries",
  }
);

journalEntrySchema.index({ userId: 1, date: -1 });

export const JournalEntry = mongoose.model<IJournalEntry>(
  "JournalEntry",
  journalEntrySchema
);
