import { Router, type IRouter } from "express";
import { db, coursesTable, lessonsTable, courseMessagesTable, enrollmentsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import {
  ListCoursesResponse,
  ListCoursesQueryParams,
  CreateCourseBody,
  GetCourseParams,
  GetCourseResponse,
  UpdateCourseParams,
  UpdateCourseBody,
  UpdateCourseResponse,
  DeleteCourseParams,
  ListLessonsParams,
  ListLessonsResponse,
  CreateLessonParams,
  CreateLessonBody,
  UpdateLessonParams,
  UpdateLessonBody,
  UpdateLessonResponse,
  DeleteLessonParams,
  ListCourseMessagesParams,
  ListCourseMessagesResponse,
  CreateCourseMessageParams,
  CreateCourseMessageBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/courses", async (req, res): Promise<void> => {
  const query = ListCoursesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const isAdmin = Boolean((req as any).session?.adminUser);
  let courses = await db.select().from(coursesTable).orderBy(coursesTable.createdAt);

  if (!isAdmin) {
    courses = courses.filter((course) => course.status === "published");
  }

  if (query.data.categoryId != null) {
    courses = courses.filter((c) => c.categoryId === query.data.categoryId);
  }
  if (query.data.status != null) {
    courses = courses.filter((c) => c.status === query.data.status);
  }
  if (query.data.featured != null) {
    courses = courses.filter((c) => c.featured === query.data.featured);
  }

  res.json(ListCoursesResponse.parse(courses));
});

router.post("/courses", async (req, res): Promise<void> => {
  const parsed = CreateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [course] = await db.insert(coursesTable).values(parsed.data).returning();
  res.status(201).json(course);
});

router.get("/courses/:id", async (req, res): Promise<void> => {
  const params = GetCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, params.data.id));
  if (!course || (course.status !== "published" && !(req as any).session?.adminUser)) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, course.id)).orderBy(lessonsTable.sortOrder);
  res.json(GetCourseResponse.parse({ ...course, lessons }));
});

router.patch("/courses/:id", async (req, res): Promise<void> => {
  const params = UpdateCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCourseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [course] = await db.update(coursesTable).set(parsed.data).where(eq(coursesTable.id, params.data.id)).returning();
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json(UpdateCourseResponse.parse(course));
});

router.delete("/courses/:id", async (req, res): Promise<void> => {
  const params = DeleteCourseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [course] = await db.delete(coursesTable).where(eq(coursesTable.id, params.data.id)).returning();
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.sendStatus(204);
});

// ─── Lessons ─────────────────────────────────────────────────────────────────

router.get("/courses/:courseId/lessons", async (req, res): Promise<void> => {
  const params = ListLessonsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, params.data.courseId)).orderBy(lessonsTable.sortOrder);
  const [course] = await db.select({ status: coursesTable.status }).from(coursesTable).where(eq(coursesTable.id, params.data.courseId));
  if (!course || (course.status !== "published" && !(req as any).session?.adminUser)) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json(ListLessonsResponse.parse(lessons));
});

router.post("/courses/:courseId/lessons", async (req, res): Promise<void> => {
  const params = CreateLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lesson] = await db.insert(lessonsTable).values({ ...parsed.data, courseId: params.data.courseId }).returning();
  res.status(201).json(lesson);
});

router.patch("/courses/:courseId/lessons/:id", async (req, res): Promise<void> => {
  const params = UpdateLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateLessonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [lesson] = await db.update(lessonsTable).set(parsed.data).where(and(eq(lessonsTable.id, params.data.id), eq(lessonsTable.courseId, params.data.courseId))).returning();
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }
  res.json(UpdateLessonResponse.parse(lesson));
});

router.delete("/courses/:courseId/lessons/:id", async (req, res): Promise<void> => {
  const params = DeleteLessonParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [lesson] = await db.delete(lessonsTable).where(and(eq(lessonsTable.id, params.data.id), eq(lessonsTable.courseId, params.data.courseId))).returning();
  if (!lesson) {
    res.status(404).json({ error: "Lesson not found" });
    return;
  }
  res.sendStatus(204);
});

// ─── Course Chat ──────────────────────────────────────────────────────────────

router.get("/courses/:courseId/messages", async (req, res): Promise<void> => {
  const params = ListCourseMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const messages = await db
    .select()
    .from(courseMessagesTable)
    .where(eq(courseMessagesTable.courseId, params.data.courseId))
    .orderBy(courseMessagesTable.createdAt)
    .limit(200);
  const [course] = await db.select({ status: coursesTable.status }).from(coursesTable).where(eq(coursesTable.id, params.data.courseId));
  if (!course || (course.status !== "published" && !(req as any).session?.adminUser)) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json(ListCourseMessagesResponse.parse(messages));
});

router.post("/courses/:courseId/messages", async (req, res): Promise<void> => {
  const params = CreateCourseMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateCourseMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const sess = (req as any).session;
  const adminUser = sess?.adminUser;
  const publicUser = sess?.user;

  let userId: number | null = null;
  let userName = "مجهول";
  let isAdmin = false;

  if (adminUser) {
    userName = adminUser.name || "Admin";
    isAdmin = true;
  } else if (publicUser) {
    userId = publicUser.id;
    userName = publicUser.name || "طالب";
  } else {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [msg] = await db
    .insert(courseMessagesTable)
    .values({
      courseId: params.data.courseId,
      userId,
      userName,
      message: parsed.data.message,
      isAdmin,
    })
    .returning();

  res.status(201).json(msg);
});

export default router;
