import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import { calendarStatusSchema, parseJsonBody } from "@/lib/validators";
import { DirectorCalendarEvent } from "@/models/DirectorCalendarEvent";

const createEventSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(200),
    date: z.string().trim().min(1, "Date is required"),
    status: calendarStatusSchema.optional(),
    note: z.string().trim().max(1000).optional(),
  })
  .strict();

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["director", "admin"]);
  if ("error" in auth) return auth.error;

  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const filter: Record<string, string> = {};

  if (status && status !== "all") {
    const parsed = calendarStatusSchema.safeParse(status);
    if (!parsed.success) return jsonError("Invalid status filter", 400);
    filter.status = parsed.data;
  }

  try {
    const events = await DirectorCalendarEvent.find(filter).sort({ date: 1 });
    return NextResponse.json(events);
  } catch (err) {
    console.error("Director get calendar error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to load calendar events", 500);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["director", "admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, createEventSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const parsedDate = new Date(parsed.data.date);
  if (Number.isNaN(parsedDate.getTime())) {
    return jsonError("Valid date is required", 400);
  }

  try {
    const event = await DirectorCalendarEvent.create({
      title: parsed.data.title,
      date: parsedDate,
      status: parsed.data.status || "submitted",
      note: parsed.data.note || "",
      createdBy: auth.user._id,
    });
    return NextResponse.json(event, { status: 201 });
  } catch (err) {
    console.error("Director create calendar event error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to create calendar event", 500);
  }
}
