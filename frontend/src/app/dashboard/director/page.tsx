"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  CalendarDays,
  ExternalLink,
  FileText,
  GraduationCap,
  UserCircle,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import Layout from "@/components/Layout";
import { ProfileEditor } from "@/components/ProfileEditor";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/FormField";
import { useAuth } from "@/context/AuthContext";
import {
  getDirectorConferences,
  getDirectorAuthors,
  getDirectorCalendarEvents,
  createDirectorCalendarEvent,
  updateDirectorCalendarEvent,
  deleteDirectorCalendarEvent,
  type AuthorDto,
  type CalendarEventDto,
  type ConferenceDto,
} from "@/lib/api";
import { safeUrl } from "@/lib/safeUrl";

const CALENDAR_STATUS_OPTIONS = [
  { value: "submitted", label: "Submitted" },
  { value: "camera-ready", label: "Camera Ready submission" },
  { value: "registered", label: "Registered" },
  { value: "presented", label: "Presented" },
] as const;

function formatDateLabel(dateStr?: string) {
  if (!dateStr) return "No date";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function toDateInputValue(dateStr?: string) {
  if (!dateStr) return "";
  if (typeof dateStr === "string" && /^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    return dateStr.slice(0, 10);
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function formatLocalDateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildMonthDays(currentMonthDate: Date): Array<Date | null> {
  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startWeekday = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const cells: Array<Date | null> = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}

export default function DirectorDashboardPage() {
  const { firebaseUser } = useAuth();
  const [activeSection, setActiveSection] = useState("overview");

  const [confs, setConfs] = useState<ConferenceDto[]>([]);
  const [confsLoading, setConfsLoading] = useState(true);
  const [confsError, setConfsError] = useState<string | null>(null);

  const [authors, setAuthors] = useState<AuthorDto[]>([]);
  const [authorsLoading, setAuthorsLoading] = useState(true);
  const [authorsError, setAuthorsError] = useState<string | null>(null);

  const [events, setEvents] = useState<CalendarEventDto[]>([]);
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");

  const [eventForm, setEventForm] = useState<{
    title: string;
    date: string;
    status: CalendarEventDto["status"];
    note: string;
  }>({
    title: "",
    date: "",
    status: "submitted",
    note: "",
  });
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [calendarSaving, setCalendarSaving] = useState(false);
  const [calendarMessage, setCalendarMessage] = useState<string | null>(null);

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const loadConferences = async () => {
    if (!firebaseUser) return;
    try {
      setConfsLoading(true);
      setConfsError(null);
      const idToken = await firebaseUser.getIdToken();
      const data = await getDirectorConferences(idToken);
      setConfs(data);
    } catch (err) {
      console.error("Failed to load conferences:", err);
      setConfsError(err instanceof Error ? err.message : "Failed to load conferences");
    } finally {
      setConfsLoading(false);
    }
  };

  const loadAuthors = async () => {
    if (!firebaseUser) return;
    try {
      setAuthorsLoading(true);
      setAuthorsError(null);
      const idToken = await firebaseUser.getIdToken();
      const data = await getDirectorAuthors(idToken);
      setAuthors(data);
    } catch (err) {
      console.error("Failed to load authors:", err);
      setAuthorsError(err instanceof Error ? err.message : "Failed to load authors");
    } finally {
      setAuthorsLoading(false);
    }
  };

  const loadCalendar = async (status = filterStatus) => {
    if (!firebaseUser) return;
    try {
      setCalendarLoading(true);
      setCalendarError(null);
      const idToken = await firebaseUser.getIdToken();
      const data = await getDirectorCalendarEvents(idToken, status);
      setEvents(data);
    } catch (err) {
      console.error("Failed to load director calendar:", err);
      setCalendarError(
        err instanceof Error ? err.message : "Failed to load calendar events"
      );
    } finally {
      setCalendarLoading(false);
    }
  };

  useEffect(() => {
    if (!firebaseUser) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      loadConferences();
      loadAuthors();
      loadCalendar();
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser]);

  const handleEventFormChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setEventForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCalendarFilterChange = async (statusValue: string) => {
    setFilterStatus(statusValue);
    await loadCalendar(statusValue);
  };

  const handleCalendarSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;

    setCalendarError(null);
    setCalendarMessage(null);

    if (!eventForm.title || !eventForm.date) {
      setCalendarError("Title and date are required.");
      return;
    }

    try {
      setCalendarSaving(true);
      const idToken = await firebaseUser.getIdToken();

      if (editingEventId) {
        await updateDirectorCalendarEvent(idToken, editingEventId, eventForm);
        setCalendarMessage("Conference calendar entry updated.");
      } else {
        await createDirectorCalendarEvent(idToken, eventForm);
        setCalendarMessage("Conference added to calendar.");
      }

      setEventForm({ title: "", date: "", status: "submitted", note: "" });
      setEditingEventId(null);
      await loadCalendar(filterStatus);
    } catch (err) {
      console.error("Failed to save calendar event:", err);
      setCalendarError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setCalendarSaving(false);
    }
  };

  const startEditEvent = (event: CalendarEventDto) => {
    setCalendarError(null);
    setCalendarMessage(null);
    setEditingEventId(event._id);
    setEventForm({
      title: event.title || "",
      date: toDateInputValue(event.date),
      status: event.status || "submitted",
      note: event.note || "",
    });
  };

  const cancelEditEvent = () => {
    setEditingEventId(null);
    setEventForm({ title: "", date: "", status: "submitted", note: "" });
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!firebaseUser) return;
    setCalendarError(null);
    setCalendarMessage(null);

    try {
      const idToken = await firebaseUser.getIdToken();
      await deleteDirectorCalendarEvent(idToken, eventId);
      setCalendarMessage("Conference removed from calendar.");
      await loadCalendar(filterStatus);
    } catch (err) {
      console.error("Failed to delete event:", err);
      setCalendarError(err instanceof Error ? err.message : "Failed to delete event");
    }
  };

  const goPrevMonth = () => {
    setCurrentMonth((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() - 1);
      return new Date(d.getFullYear(), d.getMonth(), 1);
    });
  };

  const goNextMonth = () => {
    setCurrentMonth((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + 1);
      return new Date(d.getFullYear(), d.getMonth(), 1);
    });
  };

  const monthCells = buildMonthDays(currentMonth);

  const eventsByDate = events.reduce<Record<string, CalendarEventDto[]>>(
    (acc, ev) => {
      const key = toDateInputValue(ev.date);
      if (!key) return acc;
      if (!acc[key]) acc[key] = [];
      acc[key].push(ev);
      return acc;
    },
    {}
  );

  return (
    <ProtectedRoute allowedRoles={["director", "admin"]}>
      <Layout fullWidth>
        <DashboardShell
          title="Director Panel"
          activeSection={activeSection}
          onSelect={setActiveSection}
          items={[
            { id: "overview", label: "Conference Overview", icon: FileText },
            { id: "authors", label: "Authors Overview", icon: Users },
            { id: "calendar", label: "Conference Calendar", icon: CalendarDays },
            { id: "profile", label: "My Profile", icon: UserCircle },
          ]}
        >
          <div className="space-y-6">
            {activeSection === "profile" && <ProfileEditor />}

            {activeSection === "overview" && (
              <section>
                <h1 className="mb-2 text-2xl font-bold text-ink sm:text-3xl">
                  Conference Overview
                </h1>
                <p className="mb-4 text-sm text-inkSecondary">
                  View all conferences submitted by leads. Director can{" "}
                  <span className="font-semibold text-ink">see</span> all details (lead,
                  authors, status, links) in read-only mode.
                </p>

                {confsError && (
                  <div className="mb-3">
                    <Alert tone="error">{confsError}</Alert>
                  </div>
                )}

                {confsLoading && (
                  <div className="text-sm text-inkMuted">Loading conferences…</div>
                )}

                {!confsLoading && confs.length === 0 && (
                  <div className="text-sm text-inkMuted">No conferences found yet.</div>
                )}

                {!confsLoading && confs.length > 0 && (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {confs.map((conf) => {
                      const confHref = safeUrl(conf.link);
                      return (
                        <Card
                          key={conf._id}
                          className="flex flex-col gap-2 px-4 py-3 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="line-clamp-2 text-sm font-semibold text-ink">
                                {conf.title}
                              </div>
                              <div className="text-[11px] text-inkMuted">
                                {formatDateLabel(conf.date)}
                              </div>
                            </div>
                            <Badge
                              tone={
                                conf.status === "published"
                                  ? "success"
                                  : conf.status === "presented"
                                    ? "info"
                                    : conf.status === "accepted"
                                      ? "warning"
                                      : "neutral"
                              }
                            >
                              {conf.status}
                            </Badge>
                          </div>

                          <div>
                            <div className="text-[11px] font-semibold text-inkSecondary">
                              Lead
                            </div>
                            <div className="text-[11px] text-ink">
                              {conf.lead?.displayName || conf.lead?.email || "—"}
                            </div>
                            <div className="text-[11px] text-inkMuted">
                              {conf.lead?.email}
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-semibold text-inkSecondary">
                              Team Authors
                            </div>
                            <div className="text-[11px] text-inkMuted">
                              {conf.authors && conf.authors.length > 0
                                ? conf.authors
                                    .map((a) => a.displayName || a.email || "Unnamed member")
                                    .join(", ")
                                : "None selected"}
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-semibold text-inkSecondary">
                              External Authors
                            </div>
                            <div className="text-[11px] text-inkMuted">
                              {conf.extraAuthors && conf.extraAuthors.length > 0
                                ? conf.extraAuthors
                                    .map(
                                      (a) => a.name || a.email || "Unnamed external author"
                                    )
                                    .join(", ")
                                : "None"}
                            </div>
                          </div>

                          {confHref && (
                            <a
                              href={confHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-midTeal hover:underline dark:text-accentTeal"
                            >
                              <span>Open conference website</span>
                              <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                            </a>
                          )}

                          <div className="mt-1 text-[10px] italic text-inkMuted">
                            Read-only view (changes must be done by respective lead or admin).
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {activeSection === "authors" && (
              <section>
                <h1 className="mb-2 text-2xl font-bold text-ink sm:text-3xl">
                  Authors Overview
                </h1>
                <p className="mb-4 text-sm text-inkSecondary">
                  View all external authors created by leads along with their Google Scholar profiles.
                </p>

                {authorsError && (
                  <div className="mb-3">
                    <Alert tone="error">{authorsError}</Alert>
                  </div>
                )}

                {authorsLoading && (
                  <div className="text-sm text-inkMuted">Loading authors…</div>
                )}

                {!authorsLoading && authors.length === 0 && (
                  <div className="text-sm text-inkMuted">No authors found yet.</div>
                )}

                {!authorsLoading && authors.length > 0 && (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {authors.map((author) => {
                      const scholarHref = safeUrl(author.scholarLink);
                      return (
                        <Card
                          key={author._id}
                          className="flex flex-col gap-2 px-4 py-3 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-semibold text-ink">
                                {author.name}
                              </div>
                              <div className="text-[11px] text-inkMuted">
                                {author.email || "No email"}
                              </div>
                            </div>
                            <Badge tone="neutral">Author</Badge>
                          </div>

                          <div>
                            <div className="text-[11px] font-semibold text-inkSecondary">
                              Affiliation
                            </div>
                            <div className="text-[11px] text-inkMuted">
                              {author.affiliation || "Not specified"}
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-semibold text-inkSecondary">
                              Lead
                            </div>
                            <div className="text-[11px] text-inkMuted">
                              {author.lead?.displayName || author.lead?.email || "—"}
                            </div>
                          </div>

                          {scholarHref && (
                            <a
                              href={scholarHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-midTeal hover:underline dark:text-accentTeal"
                            >
                              <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.75} />
                              <span>Google Scholar Profile</span>
                            </a>
                          )}
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {activeSection === "calendar" && (
              <section>
                <h1 className="mb-2 text-2xl font-bold text-ink sm:text-3xl">
                  Conference Calendar
                </h1>
                <p className="mb-4 text-sm text-inkSecondary">
                  Plan and track conferences in a calendar view. Add, edit, delete calendar entries and filter by status.
                </p>

                {calendarError && (
                  <div className="mb-3">
                    <Alert tone="error">{calendarError}</Alert>
                  </div>
                )}
                {calendarMessage && (
                  <div className="mb-3">
                    <Alert tone="success">{calendarMessage}</Alert>
                  </div>
                )}

                <div className="grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
                  <div className="space-y-4">
                    <Card className="p-4">
                      <form onSubmit={handleCalendarSubmit} className="space-y-3">
                        <h2 className="mb-1 text-lg font-semibold text-ink">
                          {editingEventId ? "Edit Calendar Entry" : "Add Conference to Calendar"}
                        </h2>
                        <p className="mb-1 text-[11px] text-inkMuted">
                          Write the conference name and select the date. Choose the status to organize the calendar view.
                        </p>

                        <div>
                          <FieldLabel>Conference Name</FieldLabel>
                          <Input
                            type="text"
                            name="title"
                            value={eventForm.title}
                            onChange={handleEventFormChange}
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <FieldLabel>Date</FieldLabel>
                            <Input
                              type="date"
                              name="date"
                              value={eventForm.date}
                              onChange={handleEventFormChange}
                              required
                            />
                          </div>
                          <div>
                            <FieldLabel>Status</FieldLabel>
                            <Select
                              name="status"
                              value={eventForm.status}
                              onChange={handleEventFormChange}
                            >
                              {CALENDAR_STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </Select>
                          </div>
                        </div>

                        <div>
                          <FieldLabel>Note (optional)</FieldLabel>
                          <Textarea
                            name="note"
                            value={eventForm.note}
                            onChange={handleEventFormChange}
                            rows={2}
                          />
                        </div>

                        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-1 text-[10px] text-inkMuted">
                            <span>Filter:</span>
                            <button
                              type="button"
                              onClick={() => handleCalendarFilterChange("all")}
                              className={`rounded-full border px-2 py-0.5 text-[10px] ${
                                filterStatus === "all"
                                  ? "border-midTeal bg-midTeal text-white"
                                  : "border-hairline text-inkSecondary hover:bg-surfaceSubtle"
                              }`}
                            >
                              All
                            </button>
                            {CALENDAR_STATUS_OPTIONS.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => handleCalendarFilterChange(opt.value)}
                                className={`rounded-full border px-2 py-0.5 text-[10px] ${
                                  filterStatus === opt.value
                                    ? "border-midTeal bg-midTeal text-white"
                                    : "border-hairline text-inkSecondary hover:bg-surfaceSubtle"
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          <div className="flex gap-2">
                            {editingEventId && (
                              <Button
                                variant="secondary"
                                size="xs"
                                pill
                                onClick={cancelEditEvent}
                              >
                                Cancel
                              </Button>
                            )}
                            <Button
                              type="submit"
                              size="xs"
                              pill
                              disabled={calendarSaving}
                            >
                              {calendarSaving
                                ? "Saving..."
                                : editingEventId
                                  ? "Save Changes"
                                  : "Add to Calendar"}
                            </Button>
                          </div>
                        </div>
                      </form>
                    </Card>

                    <Card className="p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-ink">
                          Calendar Entries
                        </h2>
                        {calendarLoading && (
                          <span className="text-[11px] text-inkMuted">Loading…</span>
                        )}
                      </div>

                      {!calendarLoading && events.length === 0 && (
                        <div className="text-xs text-inkMuted">
                          No events for current filter.
                        </div>
                      )}

                      {!calendarLoading && events.length > 0 && (
                        <div className="max-h-60 space-y-2 overflow-y-auto text-xs">
                          {events.map((ev) => (
                            <div
                              key={ev._id}
                              className="flex items-start justify-between gap-2 rounded-xl border border-hairline bg-surfaceSubtle px-3 py-2"
                            >
                              <div>
                                <div className="font-semibold text-ink">
                                  {ev.title}
                                </div>
                                <div className="text-[11px] text-inkSecondary">
                                  {formatDateLabel(ev.date)}
                                </div>
                                <div className="text-[10px] text-inkMuted">
                                  Status:{" "}
                                  {
                                    CALENDAR_STATUS_OPTIONS.find(
                                      (o) => o.value === ev.status
                                    )?.label
                                  }
                                </div>
                                {ev.note && (
                                  <div className="mt-0.5 line-clamp-2 text-[10px] text-inkMuted">
                                    {ev.note}
                                  </div>
                                )}
                              </div>
                              <div className="flex flex-col gap-1">
                                <Button
                                  variant="outline"
                                  size="xs"
                                  pill
                                  onClick={() => startEditEvent(ev)}
                                >
                                  Edit
                                </Button>
                                <Button
                                  variant="danger"
                                  size="xs"
                                  pill
                                  onClick={() => handleDeleteEvent(ev._id)}
                                >
                                  Delete
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </Card>
                  </div>

                  <Card className="p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold text-ink">
                          {currentMonth.toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "long",
                          })}
                        </div>
                        <div className="text-[11px] text-inkMuted">
                          Showing days with{" "}
                          {filterStatus === "all"
                            ? "any status"
                            : CALENDAR_STATUS_OPTIONS.find(
                                (o) => o.value === filterStatus
                              )?.label}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="secondary" size="xs" pill onClick={goPrevMonth}>
                          ← Prev
                        </Button>
                        <Button variant="secondary" size="xs" pill onClick={goNextMonth}>
                          Next →
                        </Button>
                      </div>
                    </div>

                    <div className="mb-1 grid grid-cols-7 text-[11px] text-inkSecondary">
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                        <div key={d} className="py-1 text-center font-semibold">
                          {d}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-[11px]">
                      {monthCells.map((day, idx) => {
                        if (!day) {
                          return (
                            <div key={idx} className="h-16 border border-transparent" />
                          );
                        }
                        const key = formatLocalDateKey(day);
                        const dayEvents = eventsByDate[key] || [];

                        return (
                          <div
                            key={key}
                            className="flex h-20 flex-col rounded-lg border border-hairline px-1 py-1"
                          >
                            <div className="mb-0.5 flex items-center justify-between">
                              <span className="text-[10px] font-semibold text-ink tabular-nums">
                                {day.getDate()}
                              </span>
                              {dayEvents.length > 0 && (
                                <span className="rounded-full bg-midTeal/15 px-1 text-[10px] text-midTeal dark:text-accentTeal tabular-nums">
                                  {dayEvents.length}
                                </span>
                              )}
                            </div>
                            <div className="flex-1 overflow-hidden">
                              {dayEvents.slice(0, 2).map((ev) => (
                                <div
                                  key={ev._id}
                                  className="mb-0.5 cursor-pointer truncate rounded bg-surfaceSubtle px-1 py-0.5 text-[10px] text-inkSecondary hover:bg-midTeal/10"
                                  title={`${ev.title} – ${
                                    CALENDAR_STATUS_OPTIONS.find(
                                      (o) => o.value === ev.status
                                    )?.label
                                  }`}
                                  onClick={() => startEditEvent(ev)}
                                >
                                  {ev.title}
                                </div>
                              ))}
                              {dayEvents.length > 2 && (
                                <div className="text-[9px] text-inkMuted">
                                  +{dayEvents.length - 2} more…
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                </div>
              </section>
            )}
          </div>
        </DashboardShell>
      </Layout>
    </ProtectedRoute>
  );
}
