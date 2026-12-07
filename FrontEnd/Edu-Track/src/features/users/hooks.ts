import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usersApi } from "@/features/users/api";
import { userKeys, usersQueryOptions } from "@/features/users/queries";
import type { CreateUserRequest, UpdateUserRequest, UserFilters } from "@/features/users/types";
export const useUsers = (filters: UserFilters = {}, enabled = true) =>
  useQuery(usersQueryOptions(filters, enabled));
function useInvalidateUsers() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: userKeys.all });
}
export function useCreateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (input: CreateUserRequest) => usersApi.create(input),
    onSuccess: async () => {
      await invalidate();
      toast.success("Utilisateur créé.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de créer l’utilisateur."),
  });
}
export function useUpdateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateUserRequest }) =>
      usersApi.update(id, input),
    onSuccess: async () => {
      await invalidate();
      toast.success("Utilisateur mis à jour.");
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Impossible de modifier l’utilisateur."),
  });
}
export function useDeleteUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (id: string) => usersApi.remove(id),
    onSuccess: async () => {
      await invalidate();
      toast.success("Utilisateur supprimé.");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Impossible de supprimer l’utilisateur.",
      ),
  });
}
