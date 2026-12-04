import mongoose, { Document, Schema, Types } from "mongoose";

export type ThemePalette = "sakura" | "peach" | "lilac" | "mint";
export type ColorMode = "light" | "dark";

export interface StudySubjectPref {
  id: string;
  name: string;
  color: "pink" | "lavender" | "peach" | "mint" | "sky";
  targetMinutes: number;
  completedMinutes: number;
}

export interface StudyGoalPref {
  id: string;
  title: string;
  completed: boolean;
}

export interface UserPreferences {
  tagline: string;
  birthdayDate: string;
  themePalette: ThemePalette;
  colorMode: ColorMode;
  soundEnabled: boolean;
  siblingLetter: string;
  siblingSignature: string;
  claimedCoupons: string[];
  study: {
    focusMinutes: number;
    shortBreakMinutes: number;
    longBreakMinutes: number;
    activeSubjectId: string | null;
    subjects: StudySubjectPref[];
    goals: StudyGoalPref[];
  };
}

export interface IUserSettings extends Document {
  displayName: string;
  theme: string;
  preferences: UserPreferences;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const studySubjectSchema = new Schema<StudySubjectPref>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    color: {
      type: String,
      enum: ["pink", "lavender", "peach", "mint", "sky"],
      default: "pink",
    },
    targetMinutes: { type: Number, default: 180, min: 1 },
    completedMinutes: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const studyGoalSchema = new Schema<StudyGoalPref>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSettingsSchema = new Schema<IUserSettings>(
  {
    displayName: {
      type: String,
      default: "Chumki",
      trim: true,
      maxlength: 100,
    },
    theme: {
      type: String,
      default: "sakura-light",
    },
    preferences: {
      tagline: {
        type: String,
        default: "Dream big, sparkle gently, and treasure every tiny moment.",
      },
      birthdayDate: {
        type: String,
        default: "2026-01-01",
      },
      themePalette: {
        type: String,
        enum: ["sakura", "peach", "lilac", "mint"],
        default: "sakura",
      },
      colorMode: {
        type: String,
        enum: ["light", "dark"],
        default: "light",
      },
      soundEnabled: {
        type: Boolean,
        default: true,
      },
      siblingLetter: {
        type: String,
        default: "",
      },
      siblingSignature: {
        type: String,
        default: "With all my love, your sibling 💕",
      },
      claimedCoupons: {
        type: [String],
        default: [],
      },
      study: {
        focusMinutes: { type: Number, default: 25, min: 1, max: 120 },
        shortBreakMinutes: { type: Number, default: 5, min: 1, max: 60 },
        longBreakMinutes: { type: Number, default: 15, min: 1, max: 90 },
        activeSubjectId: { type: String, default: null },
        subjects: { type: [studySubjectSchema], default: [] },
        goals: { type: [studyGoalSchema], default: [] },
      },
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "usersettings",
  }
);

export const UserSettings = mongoose.model<IUserSettings>(
  "UserSettings",
  userSettingsSchema
);
