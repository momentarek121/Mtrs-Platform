import { Router, type IRouter } from "express";
import { db, customerWhatsappMessagesTable, customersTable, siteSettingsTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

async function getWhatsappConfig() {
  const settings = await db.select().from(siteSettingsTable).where(
    inArray(siteSettingsTable.key, ["whatsapp_instance_id", "whatsapp_token", "whatsapp_provider"])
  );
  const config: Record<string, string> = {};
  for (const s of settings) {
    config[s.key] = s.value ?? "";
  }
  return config;
}

async function sendViaUltramsg(instanceId: string, token: string, phone: string, message: string) {
  const url = `https://api.ultramsg.com/${instanceId}/messages/chat`;
  const formData = new URLSearchParams();
  formData.append("token", token);
  formData.append("to", phone);
  formData.append("body", message);

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`UltraMsg error: ${text}`);
  }
  return await response.json();
}

async function sendViaCallmebot(phone: string, message: string, apiKey: string) {
  const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encodeURIComponent(message)}&apikey=${apiKey}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`CallMeBot error: ${response.statusText}`);
  return { sent: true };
}

router.post("/whatsapp/send", async (req, res): Promise<void> => {
  const Schema = z.object({
    phone: z.string().min(5),
    message: z.string().min(1),
    customerId: z.number().optional(),
  });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const config = await getWhatsappConfig();
  const { phone, message, customerId } = parsed.data;
  const sentBy = (req as any).session?.adminUser?.name ?? "system";

  let status = "pending";
  let errorMessage: string | null = null;

  try {
    const provider = config.whatsapp_provider || "ultramsg";
    if (provider === "ultramsg") {
      if (!config.whatsapp_instance_id || !config.whatsapp_token) {
        throw new Error("WhatsApp not configured. Please add Instance ID and Token in Settings > Integrations.");
      }
      await sendViaUltramsg(config.whatsapp_instance_id, config.whatsapp_token, phone, message);
    } else {
      await sendViaCallmebot(phone, message, config.whatsapp_token);
    }
    status = "sent";
  } catch (err: any) {
    status = "failed";
    errorMessage = err.message;
  }

  const [record] = await db.insert(customerWhatsappMessagesTable).values({
    customerId: customerId ?? null,
    phone,
    message,
    direction: "outbound",
    status,
    errorMessage,
    sentBy,
  }).returning();

  if (status === "failed") {
    res.status(502).json({ error: errorMessage, record });
    return;
  }

  res.json({ ok: true, status, record });
});

router.post("/whatsapp/send-bulk", async (req, res): Promise<void> => {
  const Schema = z.object({
    customerIds: z.array(z.number()).min(1),
    message: z.string().min(1),
  });
  const parsed = Schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const config = await getWhatsappConfig();
  const { customerIds, message } = parsed.data;
  const sentBy = (req as any).session?.adminUser?.name ?? "system";

  if (!config.whatsapp_instance_id || !config.whatsapp_token) {
    res.status(400).json({ error: "WhatsApp not configured. Please add Instance ID and Token in Settings > Integrations." });
    return;
  }

  const customers = await db.select().from(customersTable).where(inArray(customersTable.id, customerIds));
  const results = [];

  for (const customer of customers) {
    const phone = customer.whatsapp || customer.phone;
    if (!phone) {
      results.push({ customerId: customer.id, status: "skipped", error: "No phone number" });
      continue;
    }

    let status = "pending";
    let errorMessage: string | null = null;
    try {
      await sendViaUltramsg(config.whatsapp_instance_id, config.whatsapp_token, phone, message);
      status = "sent";
    } catch (err: any) {
      status = "failed";
      errorMessage = err.message;
    }

    await db.insert(customerWhatsappMessagesTable).values({
      customerId: customer.id,
      phone,
      message,
      direction: "outbound",
      status,
      errorMessage,
      sentBy,
    });

    results.push({ customerId: customer.id, name: customer.name, phone, status });
    await new Promise(r => setTimeout(r, 500));
  }

  res.json({ results });
});

router.get("/whatsapp/test-config", async (req, res): Promise<void> => {
  const config = await getWhatsappConfig();
  const configured = !!(config.whatsapp_instance_id && config.whatsapp_token);
  res.json({ configured, provider: config.whatsapp_provider || "ultramsg" });
});

export default router;
