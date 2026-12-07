import { queryOptions } from "@tanstack/react-query";
import { notificationsApi } from "@/features/notifications/api";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: () => [...notificationKeys.all, "list"] as const,
};

export const notificationsQueryOptions = () =>
  queryOptions({
    queryKey: notificationKeys.list(),
    queryFn: ({ signal }) => notificationsApi.list(signal),
    staleTime: 10_000,
  });
