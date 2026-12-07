import { queryOptions } from "@tanstack/react-query";
import { classesApi } from "@/features/classes/api";
export const classKeys = {
  all: ["classes"] as const,
  list: () => [...classKeys.all, "list"] as const,
};
export const classesQueryOptions = () =>
  queryOptions({
    queryKey: classKeys.list(),
    queryFn: ({ signal }) => classesApi.list(signal),
    staleTime: 10 * 60_000,
  });
