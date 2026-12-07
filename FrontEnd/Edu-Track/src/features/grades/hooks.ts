import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { gradesApi } from "@/features/grades/api";
import { gradeKeys, gradesQueryOptions } from "@/features/grades/queries";
import type { BulkGradesRequest, GradeFilters } from "@/features/grades/types";
export const useGrades = (filters: GradeFilters = {}, enabled = true) =>
  useQuery({ ...gradesQueryOptions(filters), enabled });
export function useSaveGrades() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: BulkGradesRequest) => gradesApi.save(input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: gradeKeys.all });
      toast.success("Notes enregistrées.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible d’enregistrer les notes."),
  });
}
