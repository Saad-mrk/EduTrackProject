import { apiRequest, endpoints } from "@/services/api-client";
import type { Session } from "@/data/timetable";

export interface TimetableService {
  list(): Promise<Session[]>;
  save(session: Session): Promise<void>;
  remove(id: string): Promise<void>;
}

export const timetableService: TimetableService = {
  async list() { return apiRequest<Session[]>(endpoints.timetable.list); },
  async save(session) { await apiRequest(endpoints.timetable.save, { method: "PUT", body: session }); },
  async remove(id) { await apiRequest(endpoints.timetable.remove(id), { method: "DELETE" }); },
};
