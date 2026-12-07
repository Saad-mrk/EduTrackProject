import { queryOptions } from "@tanstack/react-query";
import { gradesApi } from "@/features/grades/api";
import type { GradeFilters } from "@/features/grades/types";
export const gradeKeys = {
  all: ["grades"] as const,
  lists: () => [...gradeKeys.all, "list"] as const,
  list: (filters: GradeFilters = {}) => [...gradeKeys.lists(), filters] as const,
};
export const gradesQueryOptions = (filters: GradeFilters = {}) =>
  queryOptions({
    queryKey: gradeKeys.list(filters),
    queryFn: ({ signal }) => gradesApi.list(filters, signal),
    staleTime: 60_000,
  });
