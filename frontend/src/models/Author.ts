import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAuthor extends Document {
  lead?: mongoose.Types.ObjectId | null;
  name: string;
  email?: string;
  affiliation?: string;
  scholarLink?: string;
  linkedinUrl?: string;
  researchGateUrl?: string;
  orcidUrl?: string;
  websiteUrl?: string;
  photoUrl?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

const authorSchema = new Schema<IAuthor>(
  {
    lead: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    affiliation: { type: String, trim: true },
    scholarLink: { type: String, trim: true, default: "" },
    linkedinUrl: { type: String, trim: true, default: "" },
    researchGateUrl: { type: String, trim: true, default: "" },
    orcidUrl: { type: String, trim: true, default: "" },
    websiteUrl: { type: String, trim: true, default: "" },
    photoUrl: { type: String, trim: true, default: "" },
    bio: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export const Author: Model<IAuthor> =
  mongoose.models.Author || mongoose.model<IAuthor>("Author", authorSchema);
