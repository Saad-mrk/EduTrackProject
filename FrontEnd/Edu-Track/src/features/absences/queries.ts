import { queryOptions } from "@tanstack/react-query";
import { absencesApi } from "@/features/absences/api";
import type { AbsenceFilters } from "@/features/absences/types";

export const absenceKeys = {
  all: ["absences"] as const,
  lists: () => [...absenceKeys.all, "list"] as const,
  list: (filters: AbsenceFilters = {}) => [...absenceKeys.lists(), filters] as const,
};

export const absencesQueryOptions = (filters: AbsenceFilters = {}, enabled = true) =>
  queryOptions({
    queryKey: absenceKeys.list(filters),
    queryFn: ({ signal }) => absencesApi.list(filters, signal),
    staleTime: 30_000,
    enabled,
  });
