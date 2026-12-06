import { Router, type IRouter } from "express";
import { db, siteSettingsTable } from "@workspace/db";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

const DEFAULT_SETTINGS = [
  { key: "site_name", value: "MTRS", type: "text", label: "Site Name", group: "general" },
  { key: "site_tagline", value: "Brazilian Jiu-Jitsu Team", type: "text", label: "Site Tagline", group: "general" },
  { key: "site_logo_url", value: "", type: "image", label: "Site Logo", group: "general" },
  { key: "color_primary", value: "#E7000B", type: "color", label: "Primary Color (Red)", group: "design" },
  { key: "color_secondary", value: "#101828", type: "color", label: "Secondary Color (Dark)", group: "design" },
  { key: "hero_title", value: "Train Hard. Compete. Represent.", type: "text", label: "Hero Title", group: "landing" },
  { key: "hero_subtitle", value: "A community of grapplers committed to growth — from white belt to black belt, gi and no-gi. Join MTRS and become who you're meant to be.", type: "textarea", label: "Hero Subtitle", group: "landing" },
  { key: "hero_cta_text", value: "Our Legacy", type: "text", label: "Hero CTA Button Text", group: "landing" },
  { key: "hero_bg_url", value: "/hero-bg.png", type: "image", label: "Hero Background Image", group: "landing" },
  { key: "about_title", value: "More Than a Gym. A Brotherhood.", type: "text", label: "About Title", group: "landing" },
  { key: "about_text", value: "MTRS was built on one belief: the mat is the great equalizer. Whether you're a complete beginner looking for confidence or a seasoned competitor chasing gold, you belong here.", type: "textarea", label: "About Text", group: "landing" },
  { key: "about_quote", value: "On the mats, belts earn respect. Off them, character does.", type: "text", label: "About Quote", group: "landing" },
  { key: "stats_members", value: "1,000+", type: "text", label: "Athletes trained", group: "landing" },
  { key: "stats_years", value: "2021", type: "text", label: "Year founded", group: "landing" },
  { key: "stats_medals", value: "", type: "text", label: "Verified medal count (optional)", group: "landing" },
  { key: "stats_coaches", value: "", type: "text", label: "Verified coach count (optional)", group: "landing" },
  { key: "contact_phone", value: "01033663854", type: "text", label: "Contact Phone", group: "contact" },
  { key: "contact_whatsapp", value: "01033663854", type: "text", label: "Contact WhatsApp", group: "contact" },
  { key: "contact_email", value: "", type: "text", label: "Contact Email", group: "contact" },
  { key: "contact_address", value: "", type: "textarea", label: "Address", group: "contact" },
  { key: "instagram_url", value: "https://www.instagram.com/mtraacdemy/", type: "text", label: "Instagram URL", group: "social" },
  { key: "youtube_url", value: "", type: "text", label: "YouTube URL", group: "social" },
  { key: "facebook_url", value: "", type: "text", label: "Facebook URL", group: "social" },
  { key: "tiktok_url", value: "https://www.tiktok.com/@team_c.momentarek", type: "text", label: "TikTok URL", group: "social" },
  { key: "whatsapp_instance_id", value: "", type: "text", label: "WhatsApp Instance ID", group: "integrations" },
  { key: "whatsapp_token", value: "", type: "password", label: "WhatsApp API Token", group: "integrations" },
  { key: "whatsapp_provider", value: "ultramsg", type: "select", label: "WhatsApp Provider", group: "integrations" },
  { key: "gym_system_api_url", value: "", type: "text", label: "Gym System API URL", group: "integrations" },
  { key: "gym_system_api_key", value: "", type: "password", label: "Gym System API Key", group: "integrations" },
  { key: "gym_system_webhook_secret", value: "", type: "password", label: "Gym System Webhook Secret", group: "integrations" },
  { key: "footer_text", value: "Elite Brazilian Jiu-Jitsu training. Professional courses, team merchandise, and a community built on dedication and respect.", type: "textarea", label: "Footer Text", group: "general" },
];

async function ensureDefaultSettings() {
  const existing = await db.select({ key: siteSettingsTable.key }).from(siteSettingsTable);
  const existingKeys = new Set(existing.map(r => r.key));
  const toInsert = DEFAULT_SETTINGS.filter(s => !existingKeys.has(s.key));
  if (toInsert.length > 0) {
    await db.insert(siteSettingsTable).values(toInsert);
  }

  const knownLegacyValues = [
    { key: "contact_phone", value: "01033663854", legacy: [""] },
    { key: "contact_whatsapp", value: "01033663854", legacy: [""] },
    { key: "instagram_url", value: "https://www.instagram.com/mtraacdemy/", legacy: ["", "https://www.instagram.com/mtrs_bjj"] },
    { key: "tiktok_url", value: "https://www.tiktok.com/@team_c.momentarek", legacy: [""] },
  ];
  for (const setting of knownLegacyValues) {
    await db.update(siteSettingsTable)
      .set({ value: setting.value, updatedAt: new Date() })
      .where(and(
        eq(siteSettingsTable.key, setting.key),
        inArray(siteSettingsTable.value, setting.legacy),
      ));
  }
}

router.get("/site-settings", async (req, res): Promise<void> => {
  await ensureDefaultSettings();
  const { group } = req.query;
  let settings = await db.select().from(siteSettingsTable).orderBy(siteSettingsTable.id);
  if (group) settings = settings.filter(s => s.group === group);
  
  const result: Record<string, any> = {};
  for (const s of settings) {
    result[s.key] = { value: s.value, type: s.type, label: s.label, group: s.group };
  }
  res.json(result);
});

router.get("/site-settings/public", async (req, res): Promise<void> => {
  await ensureDefaultSettings();
  const settings = await db.select().from(siteSettingsTable).orderBy(siteSettingsTable.id);
  const result: Record<string, string | null> = {};
  for (const s of settings) {
    if (s.type !== "password") {
      result[s.key] = s.value;
    }
  }
  res.json(result);
});

router.put("/site-settings", async (req, res): Promise<void> => {
  const Schema = z.record(z.string(), z.string().nullable());
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  for (const [key, value] of Object.entries(parsed.data)) {
    await db
      .insert(siteSettingsTable)
      .values({ key, value, type: "text", group: "general" })
      .onConflictDoUpdate({ target: siteSettingsTable.key, set: { value, updatedAt: new Date() } });
  }
  res.json({ ok: true });
});

router.get("/site-settings/groups", async (req, res): Promise<void> => {
  res.json({
    groups: [
      { key: "general", label: "General" },
      { key: "design", label: "Design & Colors" },
      { key: "landing", label: "Landing Page Content" },
      { key: "contact", label: "Contact Info" },
      { key: "social", label: "Social Media" },
      { key: "integrations", label: "Integrations" },
    ]
  });
});

export default router;
