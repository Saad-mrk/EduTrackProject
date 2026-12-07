import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi } from "@/features/auth/api";
import { authKeys, sessionQueryOptions } from "@/features/auth/queries";
import type { LoginRequest } from "@/features/auth/types";

export function useAuth() {
  const queryClient = useQueryClient();
  const session = useQuery(sessionQueryOptions());
  const login = useMutation({
    mutationFn: (input: LoginRequest) => authApi.login(input),
    onSuccess: ({ user }) => {
      queryClient.clear();
      queryClient.setQueryData(authKeys.session(), user);
      toast.success(`Bienvenue, ${user.name}`);
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Connexion impossible."),
  });
  const logout = useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      queryClient.clear();
    },
  });
  return {
    user: session.data ?? null,
    isLoading: session.isPending,
    error: session.error,
    login,
    logout,
  };
}
