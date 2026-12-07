import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { absencesApi } from "@/features/absences/api";
import { absenceKeys, absencesQueryOptions } from "@/features/absences/queries";
import { analyticsKeys } from "@/features/analytics/queries";
import type {
  AbsenceFilters,
  DecideAbsenceRequest,
  RecordAttendanceRequest,
  SubmitJustificationRequest,
} from "@/features/absences/types";

export function useAbsences(filters: AbsenceFilters = {}, enabled = true) {
  return useQuery(absencesQueryOptions(filters, enabled));
}

function useInvalidateAbsences() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: absenceKeys.all }),
      queryClient.invalidateQueries({ queryKey: analyticsKeys.all }),
    ]);
}

export function useRecordAttendance() {
  const invalidate = useInvalidateAbsences();
  return useMutation({
    mutationFn: (input: RecordAttendanceRequest) => absencesApi.record(input),
    onSuccess: async () => {
      await invalidate();
      toast.success("Appel enregistré.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible d’enregistrer l’appel."),
  });
}

export function useDecideAbsence() {
  const invalidate = useInvalidateAbsences();
  return useMutation({
    mutationFn: (input: DecideAbsenceRequest) => absencesApi.decide(input),
    onSuccess: async (_, variables) => {
      await invalidate();
      toast.success(variables.approved ? "Justificatif approuvé." : "Justificatif rejeté.");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Impossible de traiter le justificatif.",
      ),
  });
}

export function useSubmitJustification() {
  const invalidate = useInvalidateAbsences();
  return useMutation({
    mutationFn: (input: SubmitJustificationRequest) => absencesApi.justify(input),
    onSuccess: async () => {
      await invalidate();
      toast.success("Justificatif envoyé.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible d’envoyer le justificatif."),
  });
}
