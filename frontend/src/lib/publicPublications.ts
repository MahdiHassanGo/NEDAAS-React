import { connectDB } from "@/lib/db";
import type { PublicationDto } from "@/lib/api";
import { Publication } from "@/models/Publication";

export async function getApprovedPublications(): Promise<PublicationDto[]> {
  await connectDB();
  const docs = await Publication.find({ status: "approved" })
    .select("-createdBy")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) => ({
    _id: String(doc._id),
    meta: doc.meta || "",
    title: doc.title,
    authors: doc.authors,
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
