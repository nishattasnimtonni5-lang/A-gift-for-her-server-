import mongoose, { Document, Schema, Types } from "mongoose";

export interface IStudySession extends Document {
  subject: string;
  subjectId?: string | null;
  duration: number; // minutes
  sessionType: "pomodoro" | "manual";
  completedAt: Date;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const studySessionSchema = new Schema<IStudySession>(
  {
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    subjectId: {
      type: String,
      default: null,
    },
    duration: {
      type: Number,
      required: true,
      min: 1,
      max: 1440,
    },
    sessionType: {
      type: String,
      enum: ["pomodoro", "manual"],
      default: "pomodoro",
    },
    completedAt: {
      type: Date,
      default: Date.now,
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
    collection: "studysessions",
  }
);

studySessionSchema.index({ userId: 1, completedAt: -1 });

export const StudySession = mongoose.model<IStudySession>(
  "StudySession",
  studySessionSchema
);
