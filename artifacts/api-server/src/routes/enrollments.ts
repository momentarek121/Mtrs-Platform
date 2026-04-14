import { Router, type IRouter } from "express";
import { db, enrollmentsTable, coursesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import {
  ListEnrollmentsResponse,
  CreateEnrollmentBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/enrollments", async (_req, res): Promise<void> => {
  const enrollments = await db.select().from(enrollmentsTable).orderBy(enrollmentsTable.enrolledAt);
  res.json(ListEnrollmentsResponse.parse(enrollments));
});

router.post("/enrollments", async (req, res): Promise<void> => {
  const parsed = CreateEnrollmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [enrollment] = await db.insert(enrollmentsTable).values(parsed.data).returning();

  await db
    .update(coursesTable)
    .set({ enrollmentCount: sql`${coursesTable.enrollmentCount} + 1` })
    .where(eq(coursesTable.id, parsed.data.courseId));

  res.status(201).json(enrollment);
});

export default router;
