"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, MapPin, Users } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { formatEventDate, formatPrice } from "@/components/event-card";
import { createBooking, getEvent } from "@/lib/events";
import type { EventSummary } from "@/lib/types";

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const [event, setEvent] = useState<EventSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [booking, setBooking] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");

  useEffect(() => {
    getEvent(eventId)
      .then(setEvent)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [eventId]);

  async function handleBooking(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault();
    if (!event) return;
    setBooking(true);
    setBookingMessage("");
    try {
      const created = await createBooking({ eventId: event.id, attendeeName: name, attendeeEmail: email });
      setBookingMessage(created.status === "PENDING" ? "Your reservation is pending payment. Checkout is not available yet, so your place is not confirmed." : "You're on the list. Your booking has been recorded.");
      setName("");
      setEmail("");
      const refreshed = await getEvent(event.id);
      setEvent(refreshed);
    } catch (err) {
      setBookingMessage(err instanceof Error ? err.message : "Could not complete your booking.");
    } finally {
      setBooking(false);
    }
  }

  return (
    <AppShell active="discover">
      <header className="topbar">
        <Link href="/" className="back-link"><ArrowLeft size={17} /> Back to discover</Link>
        <span className="topbar-avatar">LP</span>
      </header>

      <div className="detail-content">
        {loading && <div className="loading-panel"><span className="loading-spinner" />Loading event...</div>}
        {!loading && error && <div className="error-panel"><strong>{error}</strong><Link href="/">Return to discover</Link></div>}
        {!loading && event && (
          <>
            <div className="detail-hero">
              <img src={event.coverImage} alt="" />
              <span className="detail-format">{event.format}</span>
            </div>
            <div className="detail-layout">
              <article className="detail-main">
                <div className="event-meta"><span>{event.category}</span><span className="meta-dot" /><span>Hosted by {event.host}</span></div>
                <h1>{event.title}</h1>
                <p className="detail-summary">{event.summary}</p>
                <div className="detail-facts">
                  <div><CalendarDays size={19} /><span><strong>{formatEventDate(event.startsAt).full}</strong><small>{formatEventDate(event.startsAt).time}</small></span></div>
                  <div><MapPin size={19} /><span><strong>{event.venue}</strong><small>{event.city}, {event.country}</small></span></div>
                  <div><Users size={19} /><span><strong>{event.attendeeCount} attending</strong><small>Capacity {event.capacity.toLocaleString()}</small></span></div>
                  <div><Clock3 size={19} /><span><strong>{event.format} experience</strong><small>{event.format === "Virtual" ? "Join from anywhere" : event.format === "Hybrid" ? "Attend in person or online" : "Meet us at the venue"}</small></span></div>
                </div>
                <div className="detail-description"><h2>About this experience</h2><p>{event.description}</p><div className="tag-list">{event.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div>
              </article>

              <aside className="booking-panel">
                <div className="booking-price">{formatPrice(event.price, event.currency)}<span>{event.price === 0 ? "No ticket cost" : " per ticket"}</span></div>
                <div className="booking-availability"><span className="availability-dot" /> {Math.max(event.capacity - event.attendeeCount, 0).toLocaleString()} places remaining</div>
                {bookingMessage.startsWith("You're") || bookingMessage.startsWith("Your reservation is pending") ? (
                  <div className="booking-success">{bookingMessage.startsWith("Your reservation is pending") ? <Clock3 size={25} /> : <CheckCircle2 size={25} />}<strong>{bookingMessage.startsWith("Your reservation is pending") ? "Reservation pending." : "You're booked in."}</strong><span>{bookingMessage}</span></div>
                ) : (
                  <form className="booking-form" onSubmit={handleBooking}>
                    <h3>Save your place</h3>
                    <label>Your name<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ada Okafor" /></label>
                    <label>Email address<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
                    {bookingMessage && <p className="form-error">{bookingMessage}</p>}
                    <button type="submit" className="primary-button full-button" disabled={booking}>{booking ? "Saving your place..." : "Reserve a place"}</button>
                    <p className="booking-note">This is a demo booking flow. No payment is collected.</p>
                  </form>
                )}
              </aside>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
