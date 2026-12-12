import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAuthor extends Document {
  lead?: mongoose.Types.ObjectId | null;
  name: string;
  email?: string;
  affiliation?: string;
  createdAt: Date;
  updatedAt: Date;
}

const authorSchema = new Schema<IAuthor>(
  {
    lead: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    affiliation: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Author: Model<IAuthor> =
  mongoose.models.Author || mongoose.model<IAuthor>("Author", authorSchema);
