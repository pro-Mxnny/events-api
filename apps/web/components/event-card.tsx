"use client";

import Link from "next/link";
import { ArrowUpRight, Heart, MapPin } from "lucide-react";
import { useSavedEvents } from "@/components/saved-events-provider";
import type { EventSummary } from "@/lib/types";

export function formatEventDate(value: string) {
  const date = new Date(value);
  return {
    day: new Intl.DateTimeFormat("en", { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat("en", { month: "short" }).format(date),
    full: new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "long" }).format(date),
    time: new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(date)
  };
}

export function formatPrice(price: number, currency = "NGN") {
  if (price === 0) return "Free";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(price);
}

export function EventCard({ event, featured = false }: { event: EventSummary; featured?: boolean }) {
  const date = formatEventDate(event.startsAt);
  const { isSaved, toggleSaved } = useSavedEvents();
  const saved = isSaved(event.id);

  return (
    <article className={"event-card " + (featured ? "event-card-featured" : "")}>
      <Link href={"/events/" + event.id} className="event-card-link" aria-label={"View " + event.title}>
        <div className="event-image-wrap">
          <img className="event-image" src={event.coverImage} alt="" />
          <span className="format-pill">{event.format}</span>
          {featured && <span className="featured-label">EDITOR&apos;S PICK</span>}
          <span className="date-tile"><strong>{date.day}</strong><span>{date.month}</span></span>
        </div>
        <div className="event-card-content">
          <div className="event-meta"><span>{event.category}</span><span className="meta-dot" /> <span>{date.time}</span></div>
          <div className="event-title-row">
            <h3>{event.title}</h3>
            <span className="card-arrow"><ArrowUpRight size={17} /></span>
          </div>
          <p className="event-summary">{event.summary}</p>
          <div className="event-card-footer">
            <span className="event-location"><MapPin size={14} />{event.city === "Online" ? "Online" : event.city + ", " + event.country}</span>
            <strong className="event-price">{formatPrice(event.price, event.currency)}</strong>
          </div>
        </div>
      </Link>
      <button type="button" className={"save-event-button " + (saved ? "is-saved" : "")} onClick={() => toggleSaved(event.id)} aria-label={saved ? "Remove " + event.title + " from saved events" : "Save " + event.title} aria-pressed={saved}>
        <Heart size={17} fill={saved ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
