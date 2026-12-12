import mongoose, { Schema, type Document, type Model } from "mongoose";

export type UserRole = "member" | "lead" | "advisor" | "director" | "admin";

export interface IUser extends Document {
  uid?: string;
  email: string;
  displayName?: string | null;
  mobile?: string;
  studentId?: string;
  studentEmail?: string;
  lead?: mongoose.Types.ObjectId | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    uid: { type: String, index: true, sparse: true },
    email: { type: String, required: true, unique: true },
    displayName: String,
    mobile: String,
    studentId: String,
    studentEmail: String,
    lead: { type: Schema.Types.ObjectId, ref: "User", default: null },
    role: {
      type: String,
      enum: ["member", "lead", "advisor", "director", "admin"],
      default: "member",
    },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);
