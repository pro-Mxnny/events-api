export type EventFormat = "In-person" | "Virtual" | "Hybrid";

export interface EventSummary {
  id: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  format: EventFormat;
  startsAt: string;
  endsAt: string;
  venue: string;
  city: string;
  country: string;
  coverImage: string;
  host: string;
  price: number;
  currency: string;
  capacity: number;
  attendeeCount: number;
  tags: string[];
  featured: boolean;
}

export interface Booking {
  id: string;
  eventId: string;
  attendeeName: string;
  attendeeEmail: string;
  createdAt: string;
  status?: "PENDING" | "CONFIRMED" | "CANCELLED" | "REFUNDED";
  paymentStatus?: "NOT_REQUIRED" | "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  amount?: number;
  currency?: string;
}
