import { z } from "zod";
export const timetableSessionSchema = z.object({
  id: z.string(),
  classId: z.string(),
  subjectId: z.string(),
  teacherId: z.string(),
  day: z.number().int().min(0).max(5),
  slot: z.number().int().min(0).max(3),
  room: z.string(),
});
export const timetableSessionsSchema = z.array(timetableSessionSchema);
