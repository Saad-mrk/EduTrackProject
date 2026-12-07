import {
  useNotifications,
  useMarkAllNotificationsRead,
  useToggleNotification,
} from "@/features/notifications/hooks";

export function useNotificationsViewModel() {
  const query = useNotifications();
  const toggleMutation = useToggleNotification();
  const readAllMutation = useMarkAllNotificationsRead();
  return {
    notifications: query.data ?? [],
    isLoading: query.isPending,
    error: query.error,
    refetch: query.refetch,
    toggle: (id: string) => toggleMutation.mutate(id),
    markAllRead: () => readAllMutation.mutate(),
  };
}
