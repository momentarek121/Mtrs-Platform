import { Router, type IRouter } from "express";
import { db, ordersTable, productsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";
import {
  ListOrdersResponse,
  CreateOrderBody,
  GetOrderParams,
  GetOrderResponse,
  UpdateOrderParams,
  UpdateOrderBody,
  UpdateOrderResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/orders", requireAuth, async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  res.json(ListOrdersResponse.parse(orders));
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (!Number.isInteger(parsed.data.quantity) || parsed.data.quantity < 1) {
    res.status(400).json({ error: "Quantity must be a positive whole number" });
    return;
  }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
  if (!product || product.status !== "active") {
    res.status(404).json({ error: "Product unavailable" });
    return;
  }
  if (product.stock < parsed.data.quantity) {
    res.status(409).json({ error: "Insufficient stock" });
    return;
  }
  const calculatedTotal = (product.discountPrice ?? product.price) * parsed.data.quantity;
  const [order] = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(productsTable).where(eq(productsTable.id, product.id));
    if (!current || current.stock < parsed.data.quantity) throw new Error("INSUFFICIENT_STOCK");
    const [created] = await tx.insert(ordersTable).values({
      ...parsed.data,
      totalAmount: calculatedTotal,
    }).returning();
    await tx.update(productsTable)
      .set({ stock: sql`${productsTable.stock} - ${parsed.data.quantity}` })
      .where(eq(productsTable.id, product.id));
    return [created];
  }).catch((error) => {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") return [];
    throw error;
  });
  if (!order) {
    res.status(409).json({ error: "Insufficient stock" });
    return;
  }
  res.status(201).json(order);
});

router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(GetOrderResponse.parse(order));
});

router.patch("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [order] = await db.update(ordersTable).set(parsed.data).where(eq(ordersTable.id, params.data.id)).returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(UpdateOrderResponse.parse(order));
});

export default router;
