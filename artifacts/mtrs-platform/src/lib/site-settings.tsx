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
  contact_whatsapp?: string;
  instagram_url?: string;
  facebook_url?: string;
  tiktok_url?: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: "MTR",
  site_tagline: "Elite Brazilian Jiu-Jitsu Training | Mixed Martial Arts Excellence",
  hero_title: "MTR",
  hero_subtitle: "Champions Rise. Legends Are Made. Victory Is Ours.",
  primary_color: "#E7000B",
  contact_phone: "01033663854",
  contact_whatsapp: "01033663854",
  instagram_url: "https://www.instagram.com/mtraacdemy/",
  tiktok_url: "https://www.tiktok.com/@team_c.momentarek",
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
