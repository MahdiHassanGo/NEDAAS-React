import mongoose, { Schema, type Document, type Model } from "mongoose";
import { TEAM_GROUPS, type TeamGroup, type UserRole } from "@/lib/teamDefaults";

export { TEAM_GROUPS, type TeamGroup, type UserRole };

export interface IUser extends Document {
  uid?: string;
  email: string;
  displayName?: string | null;
  mobile?: string;
  studentId?: string;
  studentEmail?: string;
  designation?: string;
  teamGroup?: TeamGroup;
  displayOrder?: number;
  showOnHomepage?: boolean;
  isFoundingMember?: boolean;
  affiliation?: string;
  bio?: string;
  researchInterests?: string[];
  photoUrl?: string;
  scholarLink?: string;
  linkedinUrl?: string;
  researchGateUrl?: string;
  orcidUrl?: string;
  websiteUrl?: string;
  publicEmail?: string;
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
    designation: { type: String, trim: true, default: "" },
    teamGroup: { type: String, enum: TEAM_GROUPS, default: "none" },
    displayOrder: { type: Number, default: 100 },
    showOnHomepage: { type: Boolean, default: false },
    isFoundingMember: { type: Boolean, default: false },
    affiliation: { type: String, trim: true, default: "" },
    bio: { type: String, trim: true, default: "" },
    researchInterests: { type: [String], default: [] },
    photoUrl: { type: String, trim: true, default: "" },
    scholarLink: { type: String, trim: true, default: "" },
    linkedinUrl: { type: String, trim: true, default: "" },
    researchGateUrl: { type: String, trim: true, default: "" },
    orcidUrl: { type: String, trim: true, default: "" },
    websiteUrl: { type: String, trim: true, default: "" },
    publicEmail: { type: String, trim: true, default: "" },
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
