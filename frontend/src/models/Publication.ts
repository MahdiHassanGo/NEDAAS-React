import mongoose, { Schema, type Document, type Model } from "mongoose";

export type PublicationQuarter = "Q1" | "Q2" | "Q3" | "Q4" | "Other";
export type PublicationStatus = "pending" | "approved" | "rejected";

export interface IPublication extends Document {
  meta: string;
  title: string;
  authors: string;
  description: string;
  tag: string;
  link: string;
  linkLabel: string;
  quarter: PublicationQuarter;
  publisher: string;
  scopusIndexed: boolean;
  status: PublicationStatus;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const publicationSchema = new Schema<IPublication>(
  {
    meta: { type: String, required: true },
    title: { type: String, required: true },
    authors: { type: String, required: true },
    description: { type: String, required: true },
    tag: { type: String, required: true },
    link: { type: String, required: true },
    linkLabel: { type: String, required: true },
    quarter: {
      type: String,
      enum: ["Q1", "Q2", "Q3", "Q4", "Other"],
      default: "Other",
    },
    publisher: { type: String, default: "Other" },
    scopusIndexed: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

publicationSchema.index({ status: 1, createdAt: -1 });

export const Publication: Model<IPublication> =
  mongoose.models.Publication ||
  mongoose.model<IPublication>("Publication", publicationSchema);
