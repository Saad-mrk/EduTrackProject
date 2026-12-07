import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useClasses } from "@/features/classes/hooks";
import { useSubjects, useCreateSubject, useDeleteSubject } from "@/features/subjects/hooks";
import { useUsers } from "@/features/users/hooks";
import { useSettings, useUpdateSettings } from "@/features/settings/hooks";
import type { CreateSubjectRequest } from "@/features/subjects/types";

export function useSubjectsViewModel() {
  const classesQuery = useClasses();
  const subjectsQuery = useSubjects();
  const usersQuery = useUsers();
  const settingsQuery = useSettings();
  const createMutation = useCreateSubject();
  const deleteMutation = useDeleteSubject();
  const updateSettings = useUpdateSettings();
  const teachers = (usersQuery.data ?? []).filter((user) => user.role === "TEACHER");
  const [form, setForm] = useState<CreateSubjectRequest>({
    name: "",
    coef: 2,
    semester: 1,
    teacherId: "",
  });
  const [threshold, setThresholdDraft] = useState(5);

  useEffect(() => {
    if (teachers.length && !form.teacherId)
      setForm((current) => ({ ...current, teacherId: teachers[0].id }));
  }, [form.teacherId, teachers]);
  useEffect(() => {
    if (settingsQuery.data) setThresholdDraft(settingsQuery.data.threshold);
  }, [settingsQuery.data]);

  const add = async () => {
    if (form.name.trim().length < 2 || form.coef < 1 || !form.teacherId) {
      toast.error("Nom, coefficient ou enseignant invalide.");
      return;
    }
    await createMutation.mutateAsync(form);
    setForm((current) => ({ ...current, name: "" }));
  };
  const remove = (id: string) => {
    if (confirm("Supprimer cette matière ?")) deleteMutation.mutate(id);
  };
  const setThreshold = (value: number) => setThresholdDraft(value);
  const saveThreshold = () => updateSettings.mutate({ threshold: Math.max(1, threshold) });
  const refetch = async () =>
    Promise.all([
      classesQuery.refetch(),
      subjectsQuery.refetch(),
      usersQuery.refetch(),
      settingsQuery.refetch(),
    ]);

  return {
    classes: classesQuery.data ?? [],
    subjects: subjectsQuery.data ?? [],
    users: usersQuery.data ?? [],
    teachers,
    threshold,
    form,
    setForm,
    add,
    remove,
    reset: () => toast.error("La réinitialisation n’est pas disponible via l’API."),
    setThreshold,
    saveThreshold,
    isLoading:
      classesQuery.isPending ||
      subjectsQuery.isPending ||
      usersQuery.isPending ||
      settingsQuery.isPending,
    error: classesQuery.error ?? subjectsQuery.error ?? usersQuery.error ?? settingsQuery.error,
    refetch,
  };
}
