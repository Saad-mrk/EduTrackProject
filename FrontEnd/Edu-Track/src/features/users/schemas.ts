import { z } from "zod";
const role = z.enum(["ADMIN", "TEACHER", "STUDENT", "PARENT"]);
export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role,
  active: z.boolean(),
  classId: z.string().nullable(),
});
export const usersSchema = z.array(userSchema);
export const createUserSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().email(),
  role: z.enum(["ADMIN", "TEACHER", "STUDENT"]),
  classId: z.string().nullable().optional(),
});
export const updateUserSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  role: z.enum(["ADMIN", "TEACHER", "STUDENT"]).optional(),
  active: z.boolean().optional(),
  classId: z.string().nullable().optional(),
});
