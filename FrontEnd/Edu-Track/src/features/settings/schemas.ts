import { z } from "zod";
export const settingsSchema = z.object({ threshold: z.number().int().min(1) });
