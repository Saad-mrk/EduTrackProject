import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { bulkGradesSchema, gradesSchema } from "@/features/grades/schemas";
import type { BulkGradesRequest, Grade, GradeFilters } from "@/features/grades/types";
export const gradesApi = {
  async list(filters: GradeFilters = {}, signal?: AbortSignal): Promise<Grade[]> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
    const query = params.toString();
    return parseApiResponse(
      gradesSchema,
      await apiRequest<unknown>(`${endpoints.grades.list}${query ? `?${query}` : ""}`, { signal }),
    );
  },
  async save(input: BulkGradesRequest): Promise<void> {
    await apiRequest<void>(endpoints.grades.bulk, {
      method: "POST",
      body: bulkGradesSchema.parse(input),
    });
  },
};
