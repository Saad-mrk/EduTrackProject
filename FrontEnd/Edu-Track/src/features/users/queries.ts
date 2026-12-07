import { queryOptions } from "@tanstack/react-query";
import { usersApi } from "@/features/users/api";
import type { UserFilters } from "@/features/users/types";
export const userKeys = {
  all: ["users"] as const,
  list: (filters: UserFilters = {}) => [...userKeys.all, "list", filters] as const,
};
export const usersQueryOptions = (filters: UserFilters = {}, enabled = true) =>
  queryOptions({
    queryKey: userKeys.list(filters),
    queryFn: ({ signal }) => usersApi.list(filters, signal),
    staleTime: 60_000,
    enabled,
  });
