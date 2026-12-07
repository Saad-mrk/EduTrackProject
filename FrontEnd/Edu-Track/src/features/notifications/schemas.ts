import { z } from "zod";

export const notificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  date: z.string(),
  read: z.boolean(),
});
export const notificationsSchema = z.array(notificationSchema);
