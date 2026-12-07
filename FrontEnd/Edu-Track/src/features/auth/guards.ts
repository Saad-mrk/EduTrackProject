import { redirect } from "@tanstack/react-router";
import type { Role } from "@/features/auth/types";
import { sessionQueryOptions } from "@/features/auth/queries";

interface GuardContext {
  context: { queryClient: import("@tanstack/react-query").QueryClient };
}

export async function requireAuth({ context }: GuardContext): Promise<void> {
  if (typeof window === "undefined") return;
  const user = await context.queryClient.ensureQueryData(sessionQueryOptions());
  if (!user) throw redirect({ to: "/" });
}

export async function requireRole(
  { context }: GuardContext,
  roles: readonly Role[],
): Promise<void> {
  if (typeof window === "undefined") return;
  const user = await context.queryClient.ensureQueryData(sessionQueryOptions());
  if (!user) throw redirect({ to: "/" });
  if (!roles.includes(user.role)) throw redirect({ to: "/403" });
}

export const requireRoles =
  (...roles: Role[]) =>
  ({ context }: GuardContext) =>
    requireRole({ context }, roles);
