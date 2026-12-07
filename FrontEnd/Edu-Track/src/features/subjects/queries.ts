import { queryOptions } from "@tanstack/react-query";
import { subjectsApi } from "@/features/subjects/api";
export const subjectKeys = {
  all: ["subjects"] as const,
  list: () => [...subjectKeys.all, "list"] as const,
};
export const subjectsQueryOptions = () =>
  queryOptions({
    queryKey: subjectKeys.list(),
    queryFn: ({ signal }) => subjectsApi.list(signal),
    staleTime: 10 * 60_000,
  });
