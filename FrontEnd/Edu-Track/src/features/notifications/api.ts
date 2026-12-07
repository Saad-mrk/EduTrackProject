import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { notificationsSchema, notificationSchema } from "@/features/notifications/schemas";
import type { Notification } from "@/features/notifications/types";

export const notificationsApi = {
  async list(signal?: AbortSignal): Promise<Notification[]> {
    return parseApiResponse(
      notificationsSchema,
      await apiRequest<unknown>(endpoints.notifications.list, { signal }),
    );
  },
  async toggle(id: string): Promise<Notification> {
    return parseApiResponse(
      notificationSchema,
      await apiRequest<unknown>(endpoints.notifications.byId(id), { method: "PATCH", body: {} }),
    );
  },
  async markAllRead(): Promise<void> {
    await apiRequest<void>(endpoints.notifications.readAll, { method: "POST", body: {} });
  },
};
