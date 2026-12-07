import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { timetableSessionSchema, timetableSessionsSchema } from "@/features/timetable/schemas";
import type { TimetableSession } from "@/features/timetable/types";
export const timetableApi = {
  async list(signal?: AbortSignal): Promise<TimetableSession[]> {
    return parseApiResponse(
      timetableSessionsSchema,
      await apiRequest<unknown>(endpoints.timetable.sessions, { signal }),
    );
  },
  async save(session: TimetableSession): Promise<TimetableSession> {
    return parseApiResponse(
      timetableSessionSchema,
      await apiRequest<unknown>(endpoints.timetable.sessions, { method: "PUT", body: session }),
    );
  },
  async remove(id: string): Promise<void> {
    await apiRequest<void>(endpoints.timetable.sessionById(id), { method: "DELETE" });
  },
};
