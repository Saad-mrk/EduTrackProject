import { z } from "zod";
import { absenceSchema } from "@/features/absences/schemas";
import { classSchema } from "@/features/classes/schemas";
import { subjectSchema } from "@/features/subjects/schemas";
import { userSchema } from "@/features/users/schemas";
export const absenceAnalyticsSchema = z.object({
  absences: z.array(absenceSchema),
  classes: z.array(classSchema),
  subjects: z.array(subjectSchema),
  users: z.array(userSchema),
});
