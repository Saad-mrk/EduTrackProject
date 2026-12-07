import { useQuery } from "@tanstack/react-query";
import { absenceAnalyticsQueryOptions } from "@/features/analytics/queries";
export const useAbsenceAnalytics = (enabled = true) =>
  useQuery({ ...absenceAnalyticsQueryOptions(), enabled });
