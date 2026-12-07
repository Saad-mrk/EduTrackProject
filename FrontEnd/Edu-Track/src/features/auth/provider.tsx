import { useEffect, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    const handleExpired = () => {
      queryClient.clear();
      void router.navigate({ to: "/" });
    };
    window.addEventListener("edutrack:auth-expired", handleExpired);
    return () => window.removeEventListener("edutrack:auth-expired", handleExpired);
  }, [queryClient, router]);

  return children;
}
