"use client";

import { useState } from "react";
import { User, Shield, Sliders, Lock, Info } from "lucide-react";

const tabs = [
  { id: "profile", label: "Profil", icon: User },
  { id: "account", label: "Akun", icon: Shield },
  { id: "security", label: "Keamanan", icon: Lock },
  { id: "preferences", label: "Preferensi", icon: Sliders },
  { id: "about", label: "Tentang", icon: Info },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function SettingsTabs({ sections }: { sections: Record<TabId, React.ReactNode> }) {
  const [active, setActive] = useState<TabId>("profile");

  function select(id: TabId, el: HTMLElement) {
    setActive(id);
    el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }

  return (
    <div>
      <div role="tablist" aria-label="Pengaturan" className="lg-pillbar">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={active === id}
            aria-controls="settings-panel"
            onClick={(e) => select(id, e.currentTarget)}
            className="lg-pill"
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      <div
        key={active}
        id="settings-panel"
        role="tabpanel"
        aria-labelledby={`tab-${active}`}
        className="lg-panel-in"
      >
        {sections[active]}
      </div>
    </div>
  );
}
