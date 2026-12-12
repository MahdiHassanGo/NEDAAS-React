import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ConferenceStatus =
  | "submitted"
  | "accepted"
  | "presented"
  | "published";

export interface IConference extends Document {
  name: string;
  title: string;
  date?: Date | null;
  link?: string;
  lead: mongoose.Types.ObjectId;
  authors: mongoose.Types.ObjectId[];
  extraAuthors: mongoose.Types.ObjectId[];
  status: ConferenceStatus;
  paper?: {
    title?: string;
    authors?: string;
    description?: string;
    doi?: string;
    meta?: string;
    tag?: string;
    link?: string;
    linkLabel?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const conferenceSchema = new Schema<IConference>(
  {
    name: { type: String, required: true },
    title: { type: String, required: true },
    date: { type: Date },
    link: { type: String },
    lead: { type: Schema.Types.ObjectId, ref: "User", required: true },
    authors: [{ type: Schema.Types.ObjectId, ref: "User" }],
    extraAuthors: [{ type: Schema.Types.ObjectId, ref: "Author" }],
    status: {
      type: String,
      enum: ["submitted", "accepted", "presented", "published"],
      default: "submitted",
    },
    paper: {
      title: { type: String },
      authors: { type: String },
      description: { type: String },
      doi: { type: String },
      meta: { type: String },
      tag: { type: String },
      link: { type: String },
      linkLabel: { type: String },
    },
  },
  { timestamps: true }
);

export const Conference: Model<IConference> =
  mongoose.models.Conference ||
  mongoose.model<IConference>("Conference", conferenceSchema);
