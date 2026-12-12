import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import {
  calendarStatusSchema,
  objectIdSchema,
  parseJsonBody,
} from "@/lib/validators";
import { DirectorCalendarEvent } from "@/models/DirectorCalendarEvent";

const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty").max(200).optional(),
    date: z.string().trim().optional(),
    status: calendarStatusSchema.optional(),
    note: z.string().trim().max(1000).optional(),
  })
  .strict();

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["director", "admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid event ID", 400);

  const parsed = await parseJsonBody(req, updateEventSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  let parsedDate: Date | undefined;
  if (parsed.data.date !== undefined) {
    parsedDate = new Date(parsed.data.date);
    if (Number.isNaN(parsedDate.getTime())) {
      return jsonError("Invalid date format", 400);
    }
  }

  try {
    const event = await DirectorCalendarEvent.findByIdAndUpdate(
      idCheck.data,
      {
        ...(parsed.data.title !== undefined && { title: parsed.data.title }),
        ...(parsedDate !== undefined && { date: parsedDate }),
        ...(parsed.data.status !== undefined && { status: parsed.data.status }),
        ...(parsed.data.note !== undefined && { note: parsed.data.note }),
      },
      { new: true, runValidators: true }
    );

    if (!event) return jsonError("Event not found", 404);
    return NextResponse.json(event);
  } catch (err) {
    console.error("Director update calendar error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update event", 500);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["director", "admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid event ID", 400);

  try {
    const event = await DirectorCalendarEvent.findByIdAndDelete(idCheck.data);
    if (!event) return jsonError("Event not found", 404);
    return NextResponse.json({ message: "Event deleted" });
  } catch (err) {
    console.error("Director delete calendar error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to delete event", 500);
  }
}
