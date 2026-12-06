import { Router, type IRouter } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/health/store", async (_req, res): Promise<void> => {
  res.json({
    ok: true,
    database: Boolean(process.env.DATABASE_URL),
    payment: {
      configured: false,
      provider: "unconfigured",
      webhookSecret: Boolean(process.env.PAYMENT_WEBHOOK_SECRET),
    },
  });
});

router.get("/healthz", (_req, res) => {
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.json(data);
});

export default router;
