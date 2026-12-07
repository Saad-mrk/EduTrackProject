import { z } from "zod";

export const absenceSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  subjectId: z.string(),
  date: z.string(),
  kind: z.enum(["Absent", "Retard"]),
  status: z.enum(["justifiée", "non justifiée", "en attente"]),
  reason: z.string().nullable(),
});
export const absencesSchema = z.array(absenceSchema);
export const recordAttendanceSchema = z.object({
  classId: z.string().min(1),
  subjectId: z.string().min(1),
  date: z.string().date(),
  marks: z.record(z.string(), z.enum(["Présent", "Absent", "Retard"])),
});
export const justificationSchema = z.object({
  id: z.string().min(1),
  reason: z.string().trim().min(5),
});
