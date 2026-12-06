import { Router, type IRouter } from "express";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { randomUUID, createHmac, timingSafeEqual } from "crypto";
import {
  couponsTable,
  customerConsentsTable,
  customersTable,
  db,
  inventoryEventsTable,
  orderItemsTable,
  ordersTable,
  paymentsTable,
  paymentEventsTable,
  productsTable,
  shippingRatesTable,
  shippingZonesTable,
  shipmentsTable,
  storeSettingsTable,
} from "@workspace/db";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();
type StoreTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const CheckoutBody = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email(),
  customerPhone: z.string().trim().min(6).max(30).refine((phone) => phone.replace(/\D/g, "").length >= 6),
  alternativePhone: z.string().trim().max(30).optional(),
  governorate: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(120),
  address: z.string().trim().min(5).max(500),
  deliveryNotes: z.string().trim().max(1000).optional(),
  couponCode: z.string().trim().max(40).optional(),
  marketingConsent: z.boolean().optional(),
  items: z.array(z.object({
    productId: z.number().int().positive(),
    quantity: z.number().int().positive().max(100),
  })).min(1).max(100),
});

async function releaseOrderReservation(
  tx: StoreTransaction,
  order: typeof ordersTable.$inferSelect,
): Promise<void> {
  const items = await tx.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  for (const item of items) {
    await tx.update(productsTable)
      .set({ stock: sql`${productsTable.stock} + ${item.quantity}` })
      .where(eq(productsTable.id, item.productId));
    await tx.insert(inventoryEventsTable).values({
      productId: item.productId,
      type: "restock",
      quantity: item.quantity,
      reason: "order_cancelled",
      referenceId: String(order.id),
    });
  }
  if (order.couponId !== null) {
    await tx.update(couponsTable)
      .set({ usedCount: sql`greatest(${couponsTable.usedCount} - 1, 0)` })
      .where(eq(couponsTable.id, order.couponId));
  }
}

router.post("/store/checkout/quote", async (req, res): Promise<void> => {
  const parsed = CheckoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid checkout data", details: parsed.error.flatten() });
    return;
  }

  let subtotal = 0;
  const calculatedItems: Array<{ productId: number; name: string; quantity: number; unitPrice: number; lineTotal: number }> = [];

  for (const item of parsed.data.items) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId));
    if (!product || product.status !== "active") {
      res.status(404).json({ error: `Product ${item.productId} is unavailable` });
      return;
    }
    if (product.stock < item.quantity) {
      res.status(409).json({ error: `Insufficient stock for ${product.name}`, productId: product.id });
      return;
    }
    const unitPrice = product.discountPrice ?? product.price;
    const lineTotal = unitPrice * item.quantity;
    subtotal += lineTotal;
    calculatedItems.push({ productId: product.id, name: product.name, quantity: item.quantity, unitPrice, lineTotal });
  }

  let discountAmount = 0;
  if (parsed.data.couponCode) {
    const [coupon] = await db.select().from(couponsTable)
      .where(and(eq(couponsTable.code, parsed.data.couponCode.toUpperCase()), eq(couponsTable.isActive, true)));
    if (!coupon) {
      res.status(400).json({ error: "Invalid coupon code" });
      return;
    }
    const now = new Date();
    if ((coupon.startsAt && coupon.startsAt > now) || (coupon.expiresAt && coupon.expiresAt < now)) {
      res.status(400).json({ error: "Coupon is not currently valid" });
      return;
    }
    if (subtotal < coupon.minimumAmount) {
      res.status(400).json({ error: "Order does not meet coupon minimum" });
      return;
    }
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      res.status(400).json({ error: "Coupon usage limit reached" });
      return;
    }
    discountAmount = coupon.type === "percentage"
      ? subtotal * (coupon.value / 100)
      : coupon.value;
    discountAmount = Math.min(discountAmount, subtotal);
  }

  let shippingFee = 0;
  let estimatedDelivery: string | null = null;
  const zones = await db.select().from(shippingZonesTable).where(eq(shippingZonesTable.isActive, true));
  const zone = zones.find((entry) => entry.governorates.includes(parsed.data.governorate));
  if (zone) {
    const [rate] = await db.select().from(shippingRatesTable)
      .where(and(eq(shippingRatesTable.zoneId, zone.id), eq(shippingRatesTable.isActive, true)));
    if (rate) {
      shippingFee = rate.freeAbove !== null && subtotal >= rate.freeAbove ? 0 : rate.fee;
      estimatedDelivery = zone.estimatedDays;
    }
  }

  res.json({
    items: calculatedItems,
    subtotal,
    discountAmount,
    shippingFee,
    total: subtotal - discountAmount + shippingFee,
    estimatedDelivery,
  });
});

router.post("/store/orders", async (req, res): Promise<void> => {
  const parsed = CheckoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid checkout data", details: parsed.error.flatten() });
    return;
  }

  const idempotencyKey = randomUUID();

  const requestedQuantities = new Map<number, number>();
  for (const item of parsed.data.items) {
    const quantity = (requestedQuantities.get(item.productId) ?? 0) + item.quantity;
    if (quantity > 100) {
      res.status(400).json({ error: "Maximum quantity per product is 100" });
      return;
    }
    requestedQuantities.set(item.productId, quantity);
  }

  try {
    const result = await db.transaction(async (tx) => {
      const lineItems: Array<{
        productId: number;
        name: string;
        sku: string | null;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
      }> = [];
      let subtotal = 0;
      for (const [productId, quantity] of [...requestedQuantities.entries()].sort(([a], [b]) => a - b)) {
        const [currentProduct] = await tx.select().from(productsTable)
          .where(eq(productsTable.id, productId)).for("update");
        if (!currentProduct || currentProduct.status !== "active") {
          throw new Error("PRODUCT_UNAVAILABLE");
        }
        if (currentProduct.stock < quantity) {
          throw new Error("INSUFFICIENT_STOCK");
        }
        const unitPrice = currentProduct.discountPrice ?? currentProduct.price;
        const lineTotal = unitPrice * quantity;
        subtotal += lineTotal;
        lineItems.push({
          productId: currentProduct.id,
          name: currentProduct.name,
          sku: currentProduct.sku,
          unitPrice,
          quantity,
          lineTotal,
        });
      }

      let discountAmount = 0;
      let couponId: number | null = null;
      if (parsed.data.couponCode) {
        const [coupon] = await tx.select().from(couponsTable)
          .where(and(eq(couponsTable.code, parsed.data.couponCode.toUpperCase()), eq(couponsTable.isActive, true)))
          .for("update");
        if (!coupon) throw new Error("COUPON_INVALID");
        const now = new Date();
        if ((coupon.startsAt && coupon.startsAt > now) || (coupon.expiresAt && coupon.expiresAt < now)) {
          throw new Error("COUPON_NOT_ACTIVE");
        }
        if (subtotal < coupon.minimumAmount) throw new Error("COUPON_MINIMUM");
        if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
          throw new Error("COUPON_MAX_USES");
        }
        discountAmount = coupon.type === "percentage" ? subtotal * (coupon.value / 100) : coupon.value;
        discountAmount = Math.min(discountAmount, subtotal);
        couponId = coupon.id;
      }

      const zones = await tx.select().from(shippingZonesTable).where(eq(shippingZonesTable.isActive, true));
      const zone = zones.find((entry) => entry.governorates.includes(parsed.data.governorate));
      if (!zone) throw new Error("SHIPPING_NOT_CONFIGURED");
      const [rate] = await tx.select().from(shippingRatesTable)
        .where(and(eq(shippingRatesTable.zoneId, zone.id), eq(shippingRatesTable.isActive, true)))
        .for("update");
      if (!rate) throw new Error("SHIPPING_NOT_CONFIGURED");
      const shippingFee = rate.freeAbove !== null && subtotal >= rate.freeAbove ? 0 : rate.fee;
      const totalAmount = subtotal - discountAmount + shippingFee;

      const normalizedEmail = parsed.data.customerEmail.toLowerCase();
      const normalizedPhone = parsed.data.customerPhone.replace(/\D/g, "");
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`email:${normalizedEmail}`})::bigint)`);
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`phone:${normalizedPhone}`})::bigint)`);
      const matchingCustomers = await tx.select().from(customersTable).where(sql`
        lower(coalesce(${customersTable.email}, '')) = ${normalizedEmail}
        OR regexp_replace(coalesce(${customersTable.phone}, ''), '[^0-9]', '', 'g') = ${normalizedPhone}
      `).limit(2);
      if (matchingCustomers.length > 1) throw new Error("CUSTOMER_MATCH_AMBIGUOUS");

      let customerId: number;
      if (matchingCustomers.length === 1) {
        customerId = matchingCustomers[0].id;
      } else {
        const [customer] = await tx.insert(customersTable).values({
          name: parsed.data.customerName,
          email: normalizedEmail,
          phone: parsed.data.customerPhone,
          whatsapp: parsed.data.customerPhone,
          type: "buyer",
          status: "lead",
          source: "store",
          tags: ["store"],
        }).returning({ id: customersTable.id });
        customerId = customer.id;
      }

      if (parsed.data.marketingConsent !== undefined) {
        await tx.insert(customerConsentsTable).values({
          customerId,
          purpose: "marketing",
          granted: parsed.data.marketingConsent,
          source: "store_checkout",
        });
      }

      const [order] = await tx.insert(ordersTable).values({
        customerId,
        couponId,
        customerName: parsed.data.customerName,
        customerEmail: normalizedEmail,
        customerPhone: parsed.data.customerPhone,
        alternativePhone: parsed.data.alternativePhone ?? null,
        governorate: parsed.data.governorate,
        city: parsed.data.city,
        address: parsed.data.address,
        deliveryNotes: parsed.data.deliveryNotes ?? null,
        productId: lineItems[0].productId,
        quantity: lineItems.reduce((sum, item) => sum + item.quantity, 0),
        totalAmount,
        subtotalAmount: subtotal,
        discountAmount,
        shippingFee,
        status: "pending",
        paymentStatus: "pending",
      }).returning();

      for (const item of lineItems) {
        await tx.insert(orderItemsTable).values({
          orderId: order.id,
          productId: item.productId,
          name: item.name,
          sku: item.sku,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        });
        await tx.update(productsTable)
          .set({ stock: sql`${productsTable.stock} - ${item.quantity}` })
          .where(eq(productsTable.id, item.productId));
        await tx.insert(inventoryEventsTable).values({
          productId: item.productId,
          type: "reserve",
          quantity: -item.quantity,
          reason: "pending_payment",
          referenceId: String(order.id),
        });
      }

      if (couponId) {
        await tx.update(couponsTable)
          .set({ usedCount: sql`${couponsTable.usedCount} + 1` })
          .where(eq(couponsTable.id, couponId));
      }

      await tx.insert(paymentsTable).values({
        orderId: order.id,
        provider: "unconfigured",
        amount: totalAmount,
        status: "pending",
        idempotencyKey,
      });
      return { orderId: order.id, estimatedDelivery: zone.estimatedDays };
    });
    res.status(201).json({
      orderId: result.orderId,
      paymentStatus: "pending",
      paymentReady: false,
      message: "Order created. Online payment is not enabled until a payment provider is configured.",
      estimatedDelivery: result.estimatedDelivery,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      res.status(409).json({ error: "Insufficient stock" });
      return;
    }
    if (error instanceof Error && error.message === "PRODUCT_UNAVAILABLE") {
      res.status(404).json({ error: "Product unavailable" });
      return;
    }
    if (error instanceof Error && error.message === "CUSTOMER_MATCH_AMBIGUOUS") {
      res.status(409).json({ error: "Contact details match multiple customer records. Please contact MTR to complete this order." });
      return;
    }
    if (error instanceof Error && error.message === "SHIPPING_NOT_CONFIGURED") {
      res.status(503).json({ error: "Shipping is not configured for this governorate yet" });
      return;
    }
    if (error instanceof Error && error.message.startsWith("COUPON_")) {
      const messages: Record<string, string> = {
        COUPON_INVALID: "Invalid coupon code",
        COUPON_NOT_ACTIVE: "Coupon is not currently valid",
        COUPON_MINIMUM: "Order does not meet coupon minimum",
        COUPON_MAX_USES: "Coupon usage limit reached",
      };
      res.status(400).json({ error: messages[error.message] ?? "Coupon is invalid" });
      return;
    }
    throw error;
  }
});

router.get("/store/admin/orders", requireAuth, async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(sql`${ordersTable.createdAt} desc`);
  const detailed = [];
  for (const order of orders) {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    const [shipment] = await db.select().from(shipmentsTable).where(eq(shipmentsTable.orderId, order.id));
    detailed.push({ ...order, items, shipment: shipment ?? null });
  }
  res.json(detailed);
});

router.get("/store/admin/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const orderId = z.coerce.number().int().positive().safeParse(req.params.id);
  if (!orderId.success) {
    res.status(400).json({ error: "Invalid order" });
    return;
  }
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId.data));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  const [shipment] = await db.select().from(shipmentsTable).where(eq(shipmentsTable.orderId, order.id));
  res.json({ ...order, items, shipment: shipment ?? null });
});

router.get("/store/settings/payment", requireAuth, async (_req, res): Promise<void> => {
  const [setting] = await db.select().from(storeSettingsTable).where(eq(storeSettingsTable.key, "payment"));
  res.json({
    configured: false,
    provider: "unconfigured",
    setting: setting?.value ?? null,
  });
});

router.post("/store/coupons/validate", async (req, res): Promise<void> => {
  const parsed = z.object({ code: z.string().trim().min(1), subtotal: z.number().nonnegative() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid coupon request" });
    return;
  }
  const [coupon] = await db.select().from(couponsTable)
    .where(and(eq(couponsTable.code, parsed.data.code.toUpperCase()), eq(couponsTable.isActive, true)));
  if (!coupon) {
    res.status(404).json({ error: "Invalid coupon" });
    return;
  }
  res.json({
    valid: parsed.data.subtotal >= coupon.minimumAmount,
    type: coupon.type,
    value: coupon.value,
  });
});

const CouponBody = z.object({
  code: z.string().trim().min(1).max(40),
  type: z.enum(["percentage", "fixed"]),
  value: z.number().positive(),
  minimumAmount: z.number().nonnegative().default(0),
  maxUses: z.number().int().positive().nullable().optional(),
  startsAt: z.coerce.date().nullable().optional(),
  expiresAt: z.coerce.date().nullable().optional(),
  isActive: z.boolean().default(true),
});

router.get("/store/admin/coupons", requireAuth, async (_req, res): Promise<void> => {
  res.json(await db.select().from(couponsTable).orderBy(couponsTable.createdAt));
});

router.post("/store/admin/coupons", requireAuth, async (req, res): Promise<void> => {
  const parsed = CouponBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid coupon", details: parsed.error.flatten() });
    return;
  }
  const [coupon] = await db.insert(couponsTable).values({
    code: parsed.data.code.toUpperCase(),
    type: parsed.data.type,
    value: parsed.data.value,
    minimumAmount: parsed.data.minimumAmount,
    maxUses: parsed.data.maxUses,
    startsAt: parsed.data.startsAt,
    expiresAt: parsed.data.expiresAt,
    isActive: parsed.data.isActive,
  }).returning();
  res.status(201).json(coupon);
});

const ShippingZoneBody = z.object({
  name: z.string().trim().min(2).max(100),
  nameAr: z.string().trim().max(100).nullable().optional(),
  governorates: z.array(z.string().trim().min(2)).min(1),
  estimatedDays: z.string().trim().max(100).nullable().optional(),
  isActive: z.boolean().default(true),
});

router.get("/store/admin/shipping-zones", requireAuth, async (_req, res): Promise<void> => {
  res.json(await db.select().from(shippingZonesTable).orderBy(shippingZonesTable.id));
});

router.post("/store/admin/shipping-zones", requireAuth, async (req, res): Promise<void> => {
  const parsed = ShippingZoneBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid shipping zone", details: parsed.error.flatten() });
    return;
  }
  const [zone] = await db.insert(shippingZonesTable).values(parsed.data).returning();
  res.status(201).json(zone);
});

const ShippingRateBody = z.object({
  zoneId: z.number().int().positive(),
  fee: z.number().nonnegative(),
  freeAbove: z.number().positive().nullable().optional(),
  isActive: z.boolean().default(true),
});

router.post("/store/admin/shipping-rates", requireAuth, async (req, res): Promise<void> => {
  const parsed = ShippingRateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid shipping rate", details: parsed.error.flatten() });
    return;
  }
  const [rate] = await db.insert(shippingRatesTable).values(parsed.data).returning();
  res.status(201).json(rate);
});

const ShipmentBody = z.object({
  carrier: z.string().trim().max(100).nullable().optional(),
  trackingReference: z.string().trim().max(200).nullable().optional(),
  status: z.enum(["preparing", "ready", "shipped", "delivered", "returned", "cancelled"]),
  estimatedDelivery: z.string().trim().max(100).nullable().optional(),
  internalNotes: z.string().trim().max(1000).nullable().optional(),
});

router.post("/store/admin/orders/:id/shipment", requireAuth, async (req, res): Promise<void> => {
  const orderId = z.coerce.number().int().positive().safeParse(req.params.id);
  const parsed = ShipmentBody.safeParse(req.body);
  if (!orderId.success || !parsed.success) {
    res.status(400).json({ error: "Invalid shipment data" });
    return;
  }
  const [shipment] = await db.insert(shipmentsTable).values({
    orderId: orderId.data,
    ...parsed.data,
  }).onConflictDoUpdate({
    target: shipmentsTable.orderId,
    set: { ...parsed.data, updatedAt: new Date() },
  }).returning();
  res.json(shipment);
});

router.post("/store/admin/orders/:id/cancel", requireAuth, async (req, res): Promise<void> => {
  const orderId = z.coerce.number().int().positive().safeParse(req.params.id);
  if (!orderId.success) {
    res.status(400).json({ error: "Invalid order" });
    return;
  }

  await db.transaction(async (tx) => {
    const [order] = await tx.select().from(ordersTable)
      .where(eq(ordersTable.id, orderId.data))
      .for("update");
    if (!order) throw new Error("ORDER_NOT_FOUND");
    if (order.status === "cancelled") return;
    if (order.paymentStatus === "paid") throw new Error("ORDER_ALREADY_PAID");

    await releaseOrderReservation(tx, order);
    await tx.update(ordersTable).set({
      status: "cancelled",
      paymentStatus: "cancelled",
    }).where(eq(ordersTable.id, orderId.data));
    await tx.update(paymentsTable).set({
      status: "cancelled",
      updatedAt: new Date(),
    }).where(and(
      eq(paymentsTable.orderId, orderId.data),
      eq(paymentsTable.status, "pending"),
    ));
  }).catch((error) => {
    if (error instanceof Error && error.message === "ORDER_NOT_FOUND") {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    if (error instanceof Error && error.message === "ORDER_ALREADY_PAID") {
      res.status(409).json({ error: "Paid orders cannot be cancelled without processing a refund" });
      return;
    }
    throw error;
  });
  if (!res.headersSent) res.json({ ok: true });
});

router.post("/store/payments/webhook", async (req, res): Promise<void> => {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  const signatureHeader = req.header("x-mtr-signature");
  if (!secret || !signatureHeader) {
    res.status(503).json({ error: "Payment webhook is not configured" });
    return;
  }

  const rawBody = (req as typeof req & { rawBody?: Buffer }).rawBody;
  if (!rawBody) {
    res.status(400).json({ error: "Raw payment event body is unavailable" });
    return;
  }
  const signature = signatureHeader.replace(/^sha256=/i, "");
  if (!/^[a-f0-9]{64}$/i.test(signature)) {
    res.status(401).json({ error: "Invalid webhook signature" });
    return;
  }
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const received = Buffer.from(signature, "hex");
  const expectedBytes = Buffer.from(expected, "hex");
  if (received.length !== expectedBytes.length || !timingSafeEqual(received, expectedBytes)) {
    res.status(401).json({ error: "Invalid webhook signature" });
    return;
  }

  const EventBody = z.object({
    providerEventId: z.string().min(1),
    orderId: z.number().int().positive(),
    status: z.enum(["paid", "failed", "cancelled", "refunded"]),
  });
  const parsed = EventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid payment event" });
    return;
  }

  const eventResult = await db.transaction(async (tx) => {
    const [order] = await tx.select().from(ordersTable)
      .where(eq(ordersTable.id, parsed.data.orderId))
      .for("update");
    const [payment] = await tx.select().from(paymentsTable)
      .where(eq(paymentsTable.orderId, parsed.data.orderId))
      .limit(1)
      .for("update");
    if (!order || !payment) return "missing";
    if (payment.provider === "unconfigured") return "unconfigured";
    const [existingEvent] = await tx.select({ id: paymentEventsTable.id })
      .from(paymentEventsTable)
      .where(and(
        eq(paymentEventsTable.paymentId, payment.id),
        eq(paymentEventsTable.providerEventId, parsed.data.providerEventId),
      ))
      .limit(1);
    if (existingEvent) return "duplicate";
    if (payment.status === "refunded" || (payment.status === "paid" && parsed.data.status !== "refunded")) {
      return "out_of_order";
    }
    if ((payment.status === "cancelled" || order.status === "cancelled") && parsed.data.status === "paid") {
      return "out_of_order";
    }
    const [event] = await tx.insert(paymentEventsTable).values({
      paymentId: payment.id,
      providerEventId: parsed.data.providerEventId,
      eventType: parsed.data.status,
      payload: req.body,
      processed: true,
    }).onConflictDoNothing().returning({ id: paymentEventsTable.id });
    if (!event) return "duplicate";
    await tx.update(paymentsTable).set({
      status: parsed.data.status,
      updatedAt: new Date(),
    }).where(eq(paymentsTable.id, payment.id));
    if (parsed.data.status === "cancelled" && order.status !== "cancelled") {
      await releaseOrderReservation(tx, order);
    }
    const orderUpdates = parsed.data.status === "paid"
      ? { paymentStatus: parsed.data.status, status: "processing" }
      : parsed.data.status === "cancelled"
        ? { paymentStatus: parsed.data.status, status: "cancelled" }
        : { paymentStatus: parsed.data.status };
    await tx.update(ordersTable).set(orderUpdates).where(eq(ordersTable.id, parsed.data.orderId));
    return "processed";
  });

  if (eventResult === "missing") {
    res.status(404).json({ error: "Payment record not found" });
    return;
  }
  if (eventResult === "unconfigured") {
    res.status(503).json({ error: "No payment provider is configured for this order" });
    return;
  }
  if (eventResult === "out_of_order") {
    res.status(409).json({ error: "Payment event conflicts with the current payment state" });
    return;
  }
  res.json({ received: true, duplicate: eventResult === "duplicate" });
});

export default router;
