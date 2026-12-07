import { z } from "zod";

export const roleSchema = z.enum(["ADMIN", "TEACHER", "STUDENT", "PARENT"]);
export const authUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: roleSchema,
  active: z.boolean(),
  classId: z.string().nullable(),
  childId: z.string().nullable().optional(),
});
export const loginResponseSchema = z.object({
  user: authUserSchema,
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type AuthUser = z.infer<typeof authUserSchema>;
