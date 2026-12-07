import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { timetableApi } from "@/features/timetable/api";
import { timetableKeys, timetableQueryOptions } from "@/features/timetable/queries";
import type { TimetableSession } from "@/features/timetable/types";
export const useTimetable = () => useQuery(timetableQueryOptions());
function useInvalidateTimetable() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: timetableKeys.all });
}
export function useSaveTimetableSession() {
  const invalidate = useInvalidateTimetable();
  return useMutation({
    mutationFn: (session: TimetableSession) => timetableApi.save(session),
    onSuccess: async () => {
      await invalidate();
      toast.success("Séance enregistrée.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible d’enregistrer la séance."),
  });
}
export function useDeleteTimetableSession() {
  const invalidate = useInvalidateTimetable();
  return useMutation({
    mutationFn: (id: string) => timetableApi.remove(id),
    onSuccess: async () => {
      await invalidate();
      toast.success("Séance supprimée.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer la séance."),
  });
}
