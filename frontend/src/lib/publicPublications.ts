import { connectDB } from "@/lib/db";
import type { PublicationDto } from "@/lib/api";
import { enrichAuthorsString } from "@/lib/teamDirectory";
import { Author } from "@/models/Author";
import { Publication } from "@/models/Publication";
import { User } from "@/models/User";

export async function getApprovedPublications(): Promise<PublicationDto[]> {
  await connectDB();
  const [docs, users, authors] = await Promise.all([
    Publication.find({ status: "approved" })
      .select("-createdBy")
      .sort({ createdAt: -1 })
      .lean(),
    User.find({}, "_id displayName scholarLink").lean(),
    Author.find({}, "_id name scholarLink").lean(),
  ]);

  return docs.map((doc) => ({
    _id: String(doc._id),
    meta: doc.meta || "",
    title: doc.title,
    authors: enrichAuthorsString(doc.authors, users, authors),
    description: doc.description || "",
    tag: doc.tag || "",
    link: doc.link || "",
    linkLabel: doc.linkLabel || "",
    quarter: doc.quarter || "Other",
    publisher: doc.publisher || "Other",
    scopusIndexed: Boolean(doc.scopusIndexed),
    status: doc.status || "approved",
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : String(doc.createdAt || ""),
  }));
}
