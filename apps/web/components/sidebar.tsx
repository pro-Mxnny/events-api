"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, CalendarDays, Compass, LayoutDashboard, Menu, Settings2, X } from "lucide-react";

export function Sidebar({ active }: { active: "discover" | "organiser" | "settings" | "saved" }) {
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let previousY = window.scrollY;
    let ticking = false;
    const update = () => {
      const currentY = window.scrollY;
      setCompact(currentY > 28);
      if (currentY < 80) setHidden(false);
      else if (Math.abs(currentY - previousY) > 5) setHidden(currentY > previousY);
      previousY = currentY;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className={["sidebar", "plaza-nav", compact ? "nav-compact" : "", hidden ? "nav-hidden" : ""].join(" ")}>
      <div className="plaza-nav-inner">
        <Link href="/" className="brand-lockup" aria-label="La Plaza home" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="brand-wordmark"><strong>la plaza</strong><small>EVERY GATHERING, AN EXPERIENCE.</small></span>
        </Link>

        <button className="mobile-nav-toggle" type="button" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className={["side-nav", mobileOpen ? "mobile-nav-open" : ""].join(" ")} aria-label="Main navigation">
          <Link href="/" onClick={closeMenu} className={"nav-link " + (active === "discover" ? "active" : "")}>
            <Compass size={17} /><span>Discover</span>
          </Link>
          <Link href="/organiser" onClick={closeMenu} className={"nav-link " + (active === "organiser" ? "active" : "")}>
            <LayoutDashboard size={17} /><span>Organise</span>
          </Link>
          <Link href="/saved" onClick={closeMenu} className={"nav-link " + (active === "saved" ? "active" : "")}>\n            <Bookmark size={17} /><span>Saved</span>\n          </Link>\n          <Link href="/settings" onClick={closeMenu} className={"nav-link " + (active === "settings" ? "active" : "")}>
            <Settings2 size={17} /><span>Settings</span>
          </Link>
        </nav>

        <Link href="/organiser" className="nav-create-button"><CalendarDays size={16} /><span>Create an event</span></Link>
      </div>
    </header>
  );
}
