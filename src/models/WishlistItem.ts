import mongoose, { Document, Schema, Types } from "mongoose";

export type WishlistTerm = "short-term" | "long-term";
export type WishlistCategory =
  | "Travel"
  | "Self-Care"
  | "Creative"
  | "Milestones"
  | "Little Joys";

export interface IWishlistItem extends Document {
  title: string;
  description: string;
  category: WishlistCategory;
  term: WishlistTerm;
  completed: boolean;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const wishlistItemSchema = new Schema<IWishlistItem>(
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
    category: {
      type: String,
      enum: ["Travel", "Self-Care", "Creative", "Milestones", "Little Joys"],
      default: "Little Joys",
    },
    term: {
      type: String,
      enum: ["short-term", "long-term"],
      default: "short-term",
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
    collection: "wishlist",
  }
);

export const WishlistItem = mongoose.model<IWishlistItem>(
  "WishlistItem",
  wishlistItemSchema
);
