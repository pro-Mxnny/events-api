"use client";

import { useEffect, useMemo, useState } from "react";
import { Bookmark, Compass } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EventCard } from "@/components/event-card";
import { useSavedEvents } from "@/components/saved-events-provider";
import { getEvents } from "@/lib/events";
import type { EventSummary } from "@/lib/types";

export default function SavedEventsPage() {
  const { savedIds } = useSavedEvents();
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getEvents().then(setEvents).catch((err: Error) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const savedEvents = useMemo(() => events.filter((event) => savedIds.includes(event.id)), [events, savedIds]);

  return (
    <AppShell active="saved">
      <header className="topbar">
        <div className="breadcrumb"><span>Your space</span><span className="breadcrumb-slash">/</span><strong>Saved events</strong></div>
        <span className="topbar-avatar">LP</span>
      </header>
      <div className="saved-content">
        <section className="saved-intro">
          <div className="eyebrow"><Bookmark size={14} /> KEEP THE GOOD ONES CLOSE</div>
          <h1>Your saved<br /><em>experiences.</em></h1>
          <p>Events you want to come back to, all in one place.</p>
        </section>
        {loading && <div className="loading-panel">Loading your saved events...</div>}
        {!loading && error && <div className="error-panel"><strong>We couldn&apos;t load your saved events.</strong><span>{error}</span></div>}
        {!loading && !error && savedEvents.length > 0 && <div className="event-grid saved-event-grid">{savedEvents.map((event) => <EventCard key={event.id} event={event} />)}</div>}
        {!loading && !error && savedEvents.length === 0 && (
          <div className="saved-empty">
            <div className="saved-empty-icon"><Bookmark size={23} /></div>
            <h2>Your shortlist starts here.</h2>
            <p>Tap the heart on any event that catches your eye. It will be waiting here when you need it.</p>
            <Link href="/" className="primary-button"><Compass size={16} /> Explore events</Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
