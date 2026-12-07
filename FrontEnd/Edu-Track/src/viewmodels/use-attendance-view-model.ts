import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks";
import { useAbsences, useDecideAbsence, useRecordAttendance } from "@/features/absences/hooks";
import type { AttendanceMark } from "@/features/absences/types";
import { useClasses } from "@/features/classes/hooks";
import { useSubjects } from "@/features/subjects/hooks";
import { useUsers } from "@/features/users/hooks";

export function useAttendanceViewModel() {
  const { user: session } = useAuth();
  const classesQuery = useClasses();
  const subjectsQuery = useSubjects();
  const [selectedClassId, setSelectedClassId] = useState("");
  const classId = selectedClassId || classesQuery.data?.[0]?.id || "";
  const usersQuery = useUsers({ classId }, Boolean(classId));
  const students = (usersQuery.data ?? []).filter((user) => user.role === "STUDENT");
  const mine = (subjectsQuery.data ?? []).filter((subject) => subject.teacherId === session?.id);
  const subjectOptions = mine.length ? mine : (subjectsQuery.data ?? []);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const subjectId = subjectOptions.some((subject) => subject.id === selectedSubjectId)
    ? selectedSubjectId!
    : (subjectOptions[0]?.id ?? "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [marks, setMarks] = useState<Record<string, AttendanceMark>>({});
  const pendingQuery = useAbsences({ classId }, Boolean(classId));
  const recordMutation = useRecordAttendance();
  const decideMutation = useDecideAbsence();

  const pending = (pendingQuery.data ?? []).filter((absence) => absence.status === "en attente");
  const getMark = (id: string): AttendanceMark => marks[id] ?? "Présent";
  const setMark = (id: string, mark: AttendanceMark) =>
    setMarks((current) => ({ ...current, [id]: mark }));
  const changeClass = (id: string) => {
    setSelectedClassId(id);
    setMarks({});
  };
  const resetMarks = () => setMarks({});
  const save = () => {
    if (!classId || !subjectId) {
      toast.error("Sélectionnez une classe et une matière.");
      return;
    }
    const marked = students.filter((student) => getMark(student.id) !== "Présent");
    recordMutation.mutate({ classId, subjectId, date, marks }, { onSuccess: () => setMarks({}) });
    if (!marked.length) toast.message("Aucune absence ni retard à enregistrer.");
  };
  const decide = (id: string, approved: boolean) => decideMutation.mutate({ id, approved });
  const refetchLists = () => Promise.all([classesQuery.refetch(), subjectsQuery.refetch(), usersQuery.refetch()]);

  return {
    classes: classesQuery.data ?? [],
    subjects: subjectsQuery.data ?? [],
    users: usersQuery.data ?? [],
    mine,
    classId,
    changeClass,
    subjectId,
    setSubjectId: setSelectedSubjectId,
    date,
    setDate,
    students,
    getMark,
    setMark,
    resetMarks,
    save,
    pending,
    decide,
    pendingLoading: pendingQuery.isPending,
    pendingError: pendingQuery.error,
    refetchPending: pendingQuery.refetch,
    isSaving: recordMutation.isPending,
    listsLoading: classesQuery.isPending || subjectsQuery.isPending || usersQuery.isPending,
    listsError: classesQuery.error ?? subjectsQuery.error ?? usersQuery.error,
    refetchLists,
  };
}
