import { z } from "zod";
export const subjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  coef: z.number(),
  semester: z.union([z.literal(1), z.literal(2)]),
  teacherId: z.string(),
});
export const subjectsSchema = z.array(subjectSchema);
export const createSubjectSchema = z.object({
  name: z.string().trim().min(1),
  coef: z.number().positive(),
  semester: z.union([z.literal(1), z.literal(2)]),
  teacherId: z.string().min(1),
});
