import { z } from "zod";
export const classSchema = z.object({ id: z.string(), name: z.string(), filiere: z.string() });
export const classesSchema = z.array(classSchema);
