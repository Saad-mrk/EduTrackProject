import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { absenceAnalyticsSchema } from "@/features/analytics/schemas";
import type { AbsenceAnalytics } from "@/features/analytics/types";
export const analyticsApi = {
  async absences(signal?: AbortSignal): Promise<AbsenceAnalytics> {
    return parseApiResponse(
      absenceAnalyticsSchema,
      await apiRequest<unknown>(endpoints.analytics.absences, { signal }),
    );
  },
};
