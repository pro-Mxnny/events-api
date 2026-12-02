"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, CalendarDays, Users, ArrowUpRight, Pencil } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { formatEventDate, formatPrice } from "@/components/event-card";
import { createEvent, deleteEvent, getEvents, updateEvent } from "@/lib/events";
import type { EventSummary } from "@/lib/types";

const emptyForm = {
  title: "", summary: "", category: "Technology", format: "In-person",
  startsAt: "", venue: "", city: "Lagos", host: "", capacity: "100", price: "0"
};

function toLocalDateTime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function OrganiserPage() {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const data = await getEvents();
    setEvents(data);
  }

  useEffect(() => {
    refresh().catch((err: Error) => setMessage(err.message));
  }, []);

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function startEditing(event: EventSummary) {
    setEditingId(event.id);
    setForm({
      title: event.title,
      summary: event.summary,
      category: event.category,
      format: event.format,
      startsAt: toLocalDateTime(event.startsAt),
      venue: event.venue,
      city: event.city,
      host: event.host,
      capacity: String(event.capacity),
      price: String(event.price)
    });
    setShowForm(true);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const start = new Date(form.startsAt);
      const payload = {
        ...form,
        startsAt: start.toISOString(),
        capacity: Number(form.capacity),
        price: Number(form.price),
        country: "Nigeria",
        currency: "NGN",
        endsAt: new Date(start.getTime() + 2 * 60 * 60 * 1000).toISOString()
      };
      if (editingId) {
        await updateEvent(editingId, payload);
        setMessage("Your event changes have been saved.");
      } else {
        await createEvent(payload);
        setMessage("Your event has been created.");
      }
      closeForm();
      await refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save the event.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this event and its bookings?")) return;
    try {
      await deleteEvent(id);
      await refresh();
      setMessage("Event deleted.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not delete event.");
    }
  }

  return (
    <AppShell active="organiser">
      <header className="topbar">
        <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Organise</strong></div>
        <span className="topbar-avatar">LP</span>
      </header>
      <div className="organiser-content">
        <div className="organiser-heading">
          <div><div className="eyebrow"><CalendarDays size={14} /> ORGANISER WORKSPACE</div><h1>Your events,<br /><em>all in one place.</em></h1><p>Create an experience, manage the details and bring people together.</p></div>
          <button className="primary-button" onClick={() => { if (showForm) closeForm(); else { setEditingId(null); setForm(emptyForm); setShowForm(true); } }}><Plus size={17} /> {showForm ? "Close form" : "Create an event"}</button>
        </div>
        <div className="organiser-stats">
          <div><span>Published events</span><strong>{events.length}</strong><small>Across your workspace</small></div>
          <div><span>People attending</span><strong>{events.reduce((sum, event) => sum + event.attendeeCount, 0)}</strong><small>Bookings recorded</small></div>
          <div><span>Upcoming</span><strong>{events.filter((event) => new Date(event.startsAt) > new Date()).length}</strong><small>Ready to happen</small></div>
        </div>
        {message && <div className="organiser-message" role="status">{message}</div>}
        {showForm && (
          <form className="create-event-form" onSubmit={handleSubmit}>
            <div className="form-heading"><div><span>{editingId ? "UPDATE EXPERIENCE" : "NEW EXPERIENCE"}</span><h2>{editingId ? "Edit event details" : "Event details"}</h2></div><span className="form-required">* Required fields</span></div>
            <div className="form-grid">
              <label className="wide-field">Event title *<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Give your event a name" /></label>
              <label className="wide-field">Short description *<input required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="What should people know?" /></label>
              <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Technology</option><option>Business</option><option>Music</option><option>Arts & Culture</option><option>Campus</option><option>Food & Drink</option><option>Community</option><option>Networking</option><option>Wellness</option><option>Sports</option></select></label>
              <label>Format<select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })}><option>In-person</option><option>Virtual</option><option>Hybrid</option></select></label>
              <label>Date and time *<input required type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} /></label>
              <label>Venue or meeting link *<input required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Where it happens" /></label>
              <label>City *<input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
              <label>Host *<input required value={form.host} onChange={(e) => setForm({ ...form, host: e.target.value })} placeholder="Organiser name" /></label>
              <label>Capacity *<input required type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} /></label>
              <label>Ticket price (NGN)<input required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
            </div>
            <div className="form-actions"><button type="button" className="quiet-button" onClick={closeForm}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Publish event"}</button></div>
          </form>
        )}
        <div className="organiser-list-heading"><div><span>YOUR LINE-UP</span><h2>Managed events</h2></div><span>{events.length} total</span></div>
        <div className="managed-event-list">
          {events.map((event) => (
            <div className="managed-event" key={event.id}>
              <img src={event.coverImage} alt="" />
              <div className="managed-event-copy"><span>{event.category} · {event.format}</span><strong>{event.title}</strong><small>{formatEventDate(event.startsAt).full} · {event.city}</small></div>
              <div className="managed-event-metric"><Users size={16} /><strong>{event.attendeeCount}/{event.capacity}</strong><small>attending</small></div>
              <div className="managed-event-price">{formatPrice(event.price, event.currency)}</div>
              <Link href={"/events/" + event.id} className="icon-action" aria-label={"View " + event.title}><ArrowUpRight size={17} /></Link>
              <button className="icon-action" onClick={() => startEditing(event)} aria-label={"Edit " + event.title}><Pencil size={16} /></button>
              <button className="icon-action danger-action" onClick={() => handleDelete(event.id)} aria-label={"Delete " + event.title}><Trash2 size={16} /></button>
            </div>
          ))}
          {!events.length && <div className="empty-panel"><CalendarDays size={25} /><strong>No events yet</strong><span>Create your first event to see it here.</span></div>}
        </div>
        <p className="prototype-note">Organiser controls are open in this learning build. Authentication and organiser permissions are part of the security milestone.</p>
      </div>
    </AppShell>
  );
}
