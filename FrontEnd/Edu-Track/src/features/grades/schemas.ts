import { z } from "zod";
export const evalTypeSchema = z.enum(["DS", "TP", "Examen"]);
export const gradeSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  subjectId: z.string(),
  type: evalTypeSchema,
  value: z.number().min(0).max(20),
});
export const gradesSchema = z.array(gradeSchema);
export const bulkGradesSchema = z.object({
  classId: z.string().min(1),
  subjectId: z.string().min(1),
  type: evalTypeSchema,
  values: z.record(z.string(), z.number().min(0).max(20).nullable()),
});
