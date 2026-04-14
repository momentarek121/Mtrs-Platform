import { Router, type IRouter } from "express";
import { db, coursesTable, enrollmentsTable, productsTable, ordersTable } from "@workspace/db";
import { count, sum, eq, gte } from "drizzle-orm";
import { GetDashboardStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/dashboard", async (_req, res): Promise<void> => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [coursesCount] = await db.select({ count: count() }).from(coursesTable);
  const [studentsCount] = await db.select({ count: count() }).from(enrollmentsTable);
  const [productsCount] = await db.select({ count: count() }).from(productsTable);
  const [ordersCount] = await db.select({ count: count() }).from(ordersTable);
  const [revenueResult] = await db.select({ total: sum(ordersTable.totalAmount) }).from(ordersTable);
  const [recentEnrollments] = await db.select({ count: count() }).from(enrollmentsTable).where(gte(enrollmentsTable.enrolledAt, thirtyDaysAgo));
  const [publishedCourses] = await db.select({ count: count() }).from(coursesTable).where(eq(coursesTable.status, "published"));
  const [activeProducts] = await db.select({ count: count() }).from(productsTable).where(eq(productsTable.status, "active"));

  const stats = {
    totalCourses: coursesCount.count,
    totalStudents: studentsCount.count,
    totalProducts: productsCount.count,
    totalOrders: ordersCount.count,
    totalRevenue: Number(revenueResult.total ?? 0),
    recentEnrollments: recentEnrollments.count,
    publishedCourses: publishedCourses.count,
    activeProducts: activeProducts.count,
  };

  res.json(GetDashboardStatsResponse.parse(stats));
});

export default router;
