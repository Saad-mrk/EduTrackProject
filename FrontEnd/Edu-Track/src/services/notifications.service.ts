import type { Notif } from "@/models";
import { notificationsApi } from "@/features/notifications/api";
export interface NotificationsService {
  list(): Promise<Notif[]>;
  toggle(id: string): Promise<void>;
  markAllRead(): Promise<void>;
}
export const notificationsService: NotificationsService = {
  async list() {
    return (await notificationsApi.list()).map(({ id, title, date, read }) => ({
      id,
      title,
      date,
      read,
    }));
  },
  async toggle(id) {
    await notificationsApi.toggle(id);
  },
  markAllRead: () => notificationsApi.markAllRead(),
};
