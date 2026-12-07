import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { absenceSchema, absencesSchema, recordAttendanceSchema } from "@/features/absences/schemas";
import type {
  Absence,
  AbsenceFilters,
  DecideAbsenceRequest,
  RecordAttendanceRequest,
  SubmitJustificationRequest,
} from "@/features/absences/types";

function searchParams(filters: AbsenceFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export const absencesApi = {
  async list(filters: AbsenceFilters = {}, signal?: AbortSignal): Promise<Absence[]> {
    const payload = await apiRequest<unknown>(
      `${endpoints.absences.list}${searchParams(filters)}`,
      { signal },
    );
    return parseApiResponse(absencesSchema, payload);
  },
  async record(input: RecordAttendanceRequest): Promise<void> {
    await apiRequest<void>(endpoints.absences.record, {
      method: "POST",
      body: recordAttendanceSchema.parse(input),
    });
  },
  async decide({ id, approved }: DecideAbsenceRequest): Promise<Absence> {
    const payload = await apiRequest<unknown>(endpoints.absences.decision(id), {
      method: "POST",
      body: { approved },
    });
    return parseApiResponse(absenceSchema, payload);
  },
  async justify({ id, reason }: SubmitJustificationRequest): Promise<Absence> {
    const payload = await apiRequest<unknown>(endpoints.absences.justification(id), {
      method: "POST",
      body: { reason },
    });
    return parseApiResponse(absenceSchema, payload);
  },
};
