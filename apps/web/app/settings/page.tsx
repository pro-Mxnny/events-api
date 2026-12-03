"use client";

import { Check, Monitor, MoonStar, Palette, ShieldCheck, Sun } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { themes, useTheme, type ThemeName } from "@/components/theme-provider";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <AppShell active="settings">
      <header className="topbar">
        <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Settings</strong></div>
        <span className="topbar-avatar">LP</span>
      </header>

      <div className="settings-content">
        <div className="settings-intro">
          <div className="eyebrow"><Palette size={14} /> YOUR SPACE, YOUR STYLE</div>
          <h1>Settings</h1>
          <p>Make La Plaza feel a little more like yours.</p>
        </div>

        <section className="settings-section">
          <div className="settings-section-heading">
            <div className="settings-heading-icon"><Palette size={19} /></div>
            <div><h2>Appearance</h2><p>Choose the colour identity you want across the platform.</p></div>
          </div>

          <div className="theme-grid">
            {themes.map((item) => {
              const selected = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={"theme-card " + (selected ? "theme-card-selected" : "")}
                  onClick={() => setTheme(item.id as ThemeName)}
                  aria-pressed={selected}
                >
                  <div className={"theme-preview theme-preview-" + item.id}>
                    <div className="preview-top"><span /><span /><span /></div>
                    <div className="preview-layout">
                      <div className="preview-sidebar"><i /><i /><i /></div>
                      <div className="preview-content">
                        <div className="preview-line long" />
                        <div className="preview-line short" />
                        <div className="preview-cards"><i /><i /><i /></div>
                        <div className="preview-button" />
                      </div>
                    </div>
                  </div>
                  <div className="theme-card-copy">
                    <div><strong>{item.name}</strong><span>{item.inspiration}</span></div>
                    <span className={"theme-check " + (selected ? "checked" : "")}>{selected && <Check size={14} />}</span>
                  </div>
                  <p>{item.description}</p>
                  <div className="swatch-row" aria-label={item.name + " colour palette"}>
                    {item.swatches.map((colour) => <span key={colour} style={{ backgroundColor: colour }} />)}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="settings-hint"><ShieldCheck size={17} /><span>Each theme is designed with readable text, clear controls and carefully balanced contrast.</span></div>
        </section>

        <section className="settings-section preference-section">
          <div className="settings-section-heading">
            <div className="settings-heading-icon"><Monitor size={19} /></div>
            <div><h2>Interface preferences</h2><p>Your selection is saved on this device and applied throughout the app.</p></div>
          </div>
          <div className="preference-row">
            <div className="preference-icon"><Sun size={18} /></div>
            <div><strong>Theme preference</strong><span>Selected: {themes.find((item) => item.id === theme)?.name}</span></div>
            <span className="preference-value"><MoonStar size={15} /> Custom theme</span>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
