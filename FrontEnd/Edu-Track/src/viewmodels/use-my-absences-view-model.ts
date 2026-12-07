import { useState } from "react";
import { useAuth } from "@/features/auth/hooks";
import { useAbsences, useSubmitJustification } from "@/features/absences/hooks";
import { useSubjects } from "@/features/subjects/hooks";
import { useSettings } from "@/features/settings/hooks";

export function useMyAbsencesViewModel() {
  const { user } = useAuth();
  const isStudent = user?.role === "STUDENT";
  const hasParentLink = user?.role === "PARENT" && Boolean(user.childId);
  const absencesQuery = useAbsences(
    isStudent
      ? { studentId: user?.id }
      : hasParentLink
        ? { studentId: user?.childId ?? undefined }
        : {},
    isStudent || hasParentLink,
  );
  const subjectsQuery = useSubjects();
  const settingsQuery = useSettings();
  const submitMutation = useSubmitJustification();
  const [target, setTarget] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const list = absencesQuery.data ?? [];

  const submit = async () => {
    if (!target || reason.trim().length < 5) return;
    await submitMutation.mutateAsync({ id: target, reason: reason.trim() });
    setTarget(null);
    setReason("");
  };

  return {
    user,
    list,
    subjects: subjectsQuery.data ?? [],
    threshold: settingsQuery.data?.threshold ?? 5,
    target,
    openJustify: setTarget,
    close: () => setTarget(null),
    reason,
    setReason,
    submit,
    canJustify: isStudent,
    hasParentLink,
    isLoading: (isStudent || hasParentLink) && absencesQuery.isPending,
    error: absencesQuery.error ?? subjectsQuery.error ?? settingsQuery.error,
    refetch: async () =>
      Promise.all([absencesQuery.refetch(), subjectsQuery.refetch(), settingsQuery.refetch()]),
    isSubmitting: submitMutation.isPending,
  };
}
