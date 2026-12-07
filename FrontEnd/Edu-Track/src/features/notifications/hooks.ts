import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { notificationsApi } from "@/features/notifications/api";
import { notificationKeys, notificationsQueryOptions } from "@/features/notifications/queries";
import type { Notification } from "@/features/notifications/types";

export function useNotifications() {
  return useQuery(notificationsQueryOptions());
}

export function useToggleNotification() {
  const queryClient = useQueryClient();
  const queryKey = notificationKeys.list();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.toggle(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Notification[]>(queryKey);
      queryClient.setQueryData<Notification[]>(queryKey, (items) =>
        items?.map((item) => (item.id === id ? { ...item, read: !item.read } : item)),
      );
      return { previous };
    },
    onError: (error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(
        error instanceof Error ? error.message : "Impossible de modifier la notification.",
      );
    },
    onSuccess: (updated) =>
      queryClient.setQueryData<Notification[]>(queryKey, (items) =>
        items?.map((item) => (item.id === updated.id ? updated : item)),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  const queryKey = notificationKeys.list();
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Notification[]>(queryKey);
      queryClient.setQueryData<Notification[]>(queryKey, (items) =>
        items?.map((item) => ({ ...item, read: true })),
      );
      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(
        error instanceof Error ? error.message : "Impossible de mettre les notifications à jour.",
      );
    },
    onSuccess: () => toast.success("Toutes les notifications sont marquées comme lues."),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}
