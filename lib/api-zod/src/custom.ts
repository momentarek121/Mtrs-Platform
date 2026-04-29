import * as zod from "zod";

export const ListCourseMessagesParams = zod.object({
  courseId: zod.coerce.number().int().positive(),
});

export const ListCourseMessagesResponse = zod.array(
  zod.object({
    id: zod.number(),
    courseId: zod.number(),
    userId: zod.number().nullable(),
    userName: zod.string(),
    message: zod.string(),
    isAdmin: zod.boolean(),
    createdAt: zod.coerce.date(),
  })
);

export const CreateCourseMessageParams = zod.object({
  courseId: zod.coerce.number().int().positive(),
});

export const CreateCourseMessageBody = zod.object({
  message: zod.string().min(1),
  userName: zod.string().optional(),
});
