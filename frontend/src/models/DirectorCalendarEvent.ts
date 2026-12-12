import mongoose, { Schema, type Document, type Model } from "mongoose";

export type CalendarEventStatus =
  | "submitted"
  | "camera-ready"
  | "registered"
  | "presented";

export interface IDirectorCalendarEvent extends Document {
  title: string;
  date: Date;
  status: CalendarEventStatus;
  note?: string;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const directorCalendarEventSchema = new Schema<IDirectorCalendarEvent>(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    status: {
      type: String,
      enum: ["submitted", "camera-ready", "registered", "presented"],
      default: "submitted",
      index: true,
    },
    note: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const DirectorCalendarEvent: Model<IDirectorCalendarEvent> =
  mongoose.models.DirectorCalendarEvent ||
  mongoose.model<IDirectorCalendarEvent>(
    "DirectorCalendarEvent",
    directorCalendarEventSchema
  );
