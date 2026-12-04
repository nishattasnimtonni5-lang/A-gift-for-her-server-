import mongoose, { Document, Schema, Types } from "mongoose";
import { isValidDateKey } from "../utils/date";

export interface IMemory extends Document {
  title: string;
  description: string;
  imageUrl: string;
  imagePublicId?: string;
  date: string;
  favorite: boolean;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const memorySchema = new Schema<IMemory>(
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
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    date: {
      type: String,
      required: true,
      validate: {
        validator: isValidDateKey,
        message: "Date must be a valid calendar date in YYYY-MM-DD format",
      },
    },
    favorite: {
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
    collection: "memories",
  }
);

memorySchema.index({ userId: 1, date: -1 });

export const Memory = mongoose.model<IMemory>("Memory", memorySchema);
