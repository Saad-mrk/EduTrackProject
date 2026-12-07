import type { Session } from "@/data/timetable";
import { timetableApi } from "@/features/timetable/api";
export interface TimetableService {
  list(): Promise<Session[]>;
  save(session: Session): Promise<void>;
  remove(id: string): Promise<void>;
}
export const timetableService: TimetableService = {
  list: () => timetableApi.list(),
  async save(session) {
    await timetableApi.save(session);
  },
  remove: (id) => timetableApi.remove(id),
};
