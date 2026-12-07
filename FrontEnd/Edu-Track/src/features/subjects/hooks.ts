import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { subjectsApi } from "@/features/subjects/api";
import { subjectKeys, subjectsQueryOptions } from "@/features/subjects/queries";
import type { CreateSubjectRequest } from "@/features/subjects/types";
export const useSubjects = () => useQuery(subjectsQueryOptions());
export function useCreateSubject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSubjectRequest) => subjectsApi.create(input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: subjectKeys.all });
      toast.success("Matière créée.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de créer la matière."),
  });
}
export function useDeleteSubject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => subjectsApi.remove(id),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: subjectKeys.all });
      toast.success("Matière supprimée.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer la matière."),
  });
}
