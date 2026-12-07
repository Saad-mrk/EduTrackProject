import { queryOptions } from "@tanstack/react-query";
import { authApi } from "@/features/auth/api";

export const authKeys = {
  all: ["auth"] as const,
  session: () => [...authKeys.all, "session"] as const,
};

export const sessionQueryOptions = () =>
  queryOptions({
    queryKey: authKeys.session(),
    queryFn: ({ signal }) => authApi.session(signal),
    staleTime: 30_000,
    retry: false,
  });
