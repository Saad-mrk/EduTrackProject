import { useAuth } from "@/features/auth/hooks";

export function useAuthViewModel() {
  const auth = useAuth();
  return {
    session: auth.user,
    login: (email: string, password: string) =>
      auth.login.mutateAsync({ email, password }).then((result) => result.user),
    logout: () => auth.logout.mutateAsync(),
  };
}
