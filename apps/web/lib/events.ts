import type { EventSummary } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export async function getEvents(): Promise<EventSummary[]> {
  const response = await fetch(API_BASE + "/events", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load events");
  return response.json();
}

export async function getEvent(id: string): Promise<EventSummary> {
  const response = await fetch(API_BASE + "/events/" + encodeURIComponent(id), { cache: "no-store" });
  if (!response.ok) {
    if (response.status === 404) throw new Error("Event not found");
    throw new Error("Could not load this event");
  }
  return response.json();
}

export async function createBooking(payload: {
  eventId: string;
  attendeeName: string;
  attendeeEmail: string;
}): Promise<void> {
  const response = await fetch(API_BASE + "/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Could not complete your booking");
}

export async function createEvent(payload: Record<string, unknown>): Promise<EventSummary> {
  const response = await fetch(API_BASE + "/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Could not create the event");
  return result;
}

export async function updateEvent(id: string, payload: Record<string, unknown>): Promise<EventSummary> {\n  const response = await fetch(API_BASE + "/events/" + encodeURIComponent(id), {\n    method: "PUT",\n    headers: { "Content-Type": "application/json" },\n    body: JSON.stringify(payload)\n  });\n  const result = await response.json().catch(() => ({}));\n  if (!response.ok) throw new Error(result.error || "Could not update this event");\n  return result;\n}\n\nexport async function deleteEvent(id: string): Promise<void> {
  const response = await fetch(API_BASE + "/events/" + encodeURIComponent(id), { method: "DELETE" });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Could not delete this event");
  }
}
