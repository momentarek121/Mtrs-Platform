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
  store_title?: string;
  store_subtitle?: string;
  store_badge_new?: string;
  store_badge_sale?: string;
  store_badge_exclusive?: string;
  store_empty_title?: string;
  store_empty_desc?: string;
  currency?: string;
  currency_symbol?: string;
  shipping_cost?: string;
  payment_cod_enabled?: string;
  payment_bank_enabled?: string;
  payment_bank_details?: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: "Team Momen Tarek",
  site_tagline: "Elite Brazilian Jiu-Jitsu Training | Mixed Martial Arts Excellence",
  hero_title: "TEAM MOMEN TAREK",
  hero_subtitle: "Champions Rise. Legends Are Made. Victory Is Ours.",
  primary_color: "#E7000B",
  instagram_url: "https://www.instagram.com/mtrs_bjj",
  currency: "USD",
  currency_symbol: "$",
  shipping_cost: "0",
  payment_cod_enabled: "true",
  payment_bank_enabled: "false",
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
