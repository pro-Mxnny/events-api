"use client";

import Link from "next/link";
import { Compass, LayoutDashboard, Settings2, Ticket, Sparkles } from "lucide-react";

export function Sidebar({ active }: { active: "discover" | "organiser" | "settings" }) {
  return (
    <aside className="sidebar">
      <Link href="/" className="brand-lockup" aria-label="Gather home">
        <span className="brand-mark"><Sparkles size={19} strokeWidth={2.2} /></span>
        <span className="brand-name">gather<span>.</span></span>
      </Link>

      <div className="workspace-label">YOUR SPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        <Link href="/" className={"nav-link " + (active === "discover" ? "active" : "")}>
          <Compass size={18} /><span>Discover</span>
        </Link>
        <Link href="/organiser" className={"nav-link " + (active === "organiser" ? "active" : "")}>
          <LayoutDashboard size={18} /><span>Organise</span>
        </Link>
        <Link href="/settings" className={"nav-link settings-link " + (active === "settings" ? "active" : "")}>
          <Settings2 size={18} /><span>Settings</span>
        </Link>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-note">
          <div className="note-icon"><Ticket size={16} /></div>
          <p>Good things happen when people get together.</p>
        </div>
        <div className="profile-row">
          <div className="avatar">G</div>
          <div className="profile-copy"><strong>Guest account</strong><span>Exploring Gather</span></div>
          <span className="profile-dot" />
        </div>
      </div>
    </aside>
  );
}
