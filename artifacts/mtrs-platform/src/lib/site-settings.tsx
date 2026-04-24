import { useState, useEffect, createContext, useContext } from "react";

export interface SiteSettings {
  site_name?: string;
  site_tagline?: string;
  site_logo_url?: string;
  hero_title?: string;
  hero_subtitle?: string;
  hero_bg_url?: string;
  primary_color?: string;
  contact_email?: string;
  contact_phone?: string;
  instagram_url?: string;
  facebook_url?: string;
  contact_whatsapp?: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: "Team Momen Tarek",
  site_tagline: "Elite Brazilian Jiu-Jitsu Training | Mixed Martial Arts Excellence",
  hero_title: "TEAM MOMEN TAREK",
  hero_subtitle: "Champions Rise. Legends Are Made. Victory Is Ours.",
  primary_color: "#E7000B",
  instagram_url: "https://www.instagram.com/mtrs_bjj",
};

const SiteSettingsContext = createContext<SiteSettings>(DEFAULT_SETTINGS);

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    fetch("/api/site-settings/public")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data) setSettings({ ...DEFAULT_SETTINGS, ...data });
      })
      .catch(() => {});
  }, []);

  return (
    <SiteSettingsContext.Provider value={settings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
