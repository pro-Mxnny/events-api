"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, ChevronDown, Compass, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EventCard } from "@/components/event-card";
import { getEvents } from "@/lib/events";
import type { EventSummary } from "@/lib/types";

const categories = ["All events", "Technology", "Business", "Music", "Arts & Culture", "Campus", "Food & Drink", "Community", "Networking", "Wellness", "Sports"];
const formats = ["All formats", "In-person", "Virtual", "Hybrid"];
const dateRanges = ["Any date", "Today", "This week", "This month"];
const sortOptions = ["Soonest first", "Price: low to high", "Price: high to low"];

export default function DiscoverPage() {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [category, setCategory] = useState("All events");
  const [format, setFormat] = useState("All formats");
  const [dateRange, setDateRange] = useState("Any date");
  const [sortBy, setSortBy] = useState("Soonest first");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredEvents = useMemo(() => {
    const search = query.trim().toLowerCase();
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const weekEnd = new Date(today);
    weekEnd.setDate(today.getDate() + 7);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 1);

    return events.filter((event) => {
      const categoryMatch = category === "All events" || event.category === category;
      const formatMatch = format === "All formats" || event.format === format;
      const text = [event.title, event.summary, event.city, event.host, event.category, ...event.tags].join(" ").toLowerCase();
      const eventDate = new Date(event.startsAt);
      const dateMatch =
        dateRange === "Any date" ||
        (dateRange === "Today" && eventDate >= today && eventDate < tomorrow) ||
        (dateRange === "This week" && eventDate >= today && eventDate < weekEnd) ||
        (dateRange === "This month" && eventDate >= today && eventDate < monthEnd);
      return categoryMatch && formatMatch && dateMatch && (!search || text.includes(search));
    }).sort((a, b) => {
      if (sortBy === "Price: low to high") return a.price - b.price;
      if (sortBy === "Price: high to low") return b.price - a.price;
      return new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
    });
  }, [events, category, format, dateRange, sortBy, query]);

  const featured = filteredEvents.find((event) => event.featured) || filteredEvents[0];
  const remaining = filteredEvents.filter((event) => event.id !== featured?.id);

  function clearFilters() {
    setCategory("All events");
    setFormat("All formats");
    setDateRange("Any date");
    setSortBy("Soonest first");
    setQuery("");
  }

  return (
    <AppShell active="discover">
      <header className="topbar">
        <div className="breadcrumb"><span>Explore</span><span className="breadcrumb-slash">/</span><strong>Discover</strong></div>
        <div className="topbar-actions">
          <span className="location-chip"><span className="location-pulse" /> Lagos, Nigeria <ChevronDown size={14} /></span>
          <span className="topbar-avatar">LP</span>
        </div>
      </header>

      <div className="content-wrap">
        <section className="welcome-row">
          <div>
            <div className="eyebrow"><Sparkles size={14} /> MAKE ROOM FOR SOMETHING GOOD</div>
            <h1>Find your next<br /><em>great experience.</em></h1>
            <p className="welcome-copy">Good events bring people together. Find the ones worth showing up for.</p>
          </div>
          <div className="welcome-side-note">
            <div className="side-note-icon"><CalendarDays size={20} /></div>
            <div><strong>{events.length ? events.length + " experiences" : "Discover experiences"}</strong><span>Worth putting on your calendar</span></div>
          </div>
        </section>

        <section className="discovery-tools" aria-label="Find events">
          <label className="search-field">
            <Search size={19} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events, interests, places..." />
            <kbd>⌘ K</kbd>
          </label>
          <label className="select-field">
            <SlidersHorizontal size={17} />
            <select value={format} onChange={(event) => setFormat(event.target.value)} aria-label="Filter by event format">
              {formats.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="select-field compact-filter">
            <CalendarDays size={16} />
            <select value={dateRange} onChange={(event) => setDateRange(event.target.value)} aria-label="Filter by date">
              {dateRanges.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="select-field compact-filter">
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort events">
              {sortOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </section>

        <div className="category-row" role="tablist" aria-label="Event categories">
          {categories.map((item) => (
            <button key={item} className={"category-tab " + (category === item ? "selected" : "")} onClick={() => setCategory(item)} aria-selected={category === item}>
              {item}
            </button>
          ))}
        </div>

        <section className="events-section">
          <div className="section-heading">
            <div><div className="section-kicker">CURATED FOR YOU</div><h2>Happening soon</h2></div>
            <span className="result-count">{filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}</span>
          </div>

          {loading && <div className="loading-panel"><span className="loading-spinner" />Finding experiences...</div>}
          {!loading && error && (
            <div className="error-panel">
              <strong>We couldn&apos;t reach the events service.</strong>
              <span>Make sure the Express API is running on port 4000, then refresh this page.</span>
            </div>
          )}
          {!loading && !error && filteredEvents.length === 0 && (
            <div className="empty-panel"><Compass size={25} /><strong>No events match that search.</strong><span>Try another keyword or clear a filter.</span><button onClick={clearFilters}>Clear filters</button></div>
          )}

          {!loading && !error && featured && (
            <div className="featured-grid">
              <EventCard event={featured} featured />
              <div className="featured-aside">
                <div className="aside-heading"><span>THE PLAZA EDIT</span><ArrowRight size={16} /></div>
                <div className="aside-copy">A little inspiration for your next day out.</div>
                <div className="aside-stat"><strong>{remaining.length + 1}</strong><span>ways to spend your time</span></div>
                <div className="aside-bottom"><span className="mini-orbit orbit-one" /><span className="mini-orbit orbit-two" /><span className="mini-orbit orbit-three" /><Sparkles size={20} /></div>
              </div>
            </div>
          )}

          {!loading && !error && remaining.length > 0 && (
            <>
              <div className="section-heading secondary-heading">
                <div><div className="section-kicker">MORE TO EXPLORE</div><h2>Make a plan</h2></div>
                <span className="subtle-link">Picked for curious people <ArrowRight size={15} /></span>
              </div>
              <div className="event-grid">
                {remaining.map((event) => <EventCard key={event.id} event={event} />)}
              </div>
            </>
          )}
        </section>

        <footer className="page-footer"><span>La Plaza — Every gathering, an experience.</span><span>Discover · Connect · Experience</span></footer>
      </div>
    </AppShell>
  );
}
