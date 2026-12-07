import { queryOptions } from "@tanstack/react-query";
import { analyticsApi } from "@/features/analytics/api";
export const analyticsKeys = {
  all: ["analytics"] as const,
  absences: () => [...analyticsKeys.all, "absences"] as const,
};
export const absenceAnalyticsQueryOptions = () =>
  queryOptions({
    queryKey: analyticsKeys.absences(),
    queryFn: ({ signal }) => analyticsApi.absences(signal),
    staleTime: 60_000,
  });
