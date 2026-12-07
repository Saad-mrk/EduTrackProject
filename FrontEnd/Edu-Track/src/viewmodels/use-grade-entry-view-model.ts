import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/hooks";
import { useClasses } from "@/features/classes/hooks";
import { useGrades, useSaveGrades } from "@/features/grades/hooks";
import { useSubjects } from "@/features/subjects/hooks";
import { useUsers } from "@/features/users/hooks";
import { isValidGrade, type EvalType } from "@/lib/grades";

export function useGradeEntryViewModel() {
  const { user: session } = useAuth();
  const classesQuery = useClasses();
  const subjectsQuery = useSubjects();
  const [selectedClassId, setSelectedClassId] = useState("");
  const classId = selectedClassId || classesQuery.data?.[0]?.id || "";
  const usersQuery = useUsers({ classId }, Boolean(classId));
  const students = (usersQuery.data ?? []).filter((user) => user.role === "STUDENT");
  const mySubjects = (subjectsQuery.data ?? []).filter((subject) => subject.teacherId === session?.id);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const subjectId = mySubjects.some((subject) => subject.id === selectedSubjectId)
    ? selectedSubjectId!
    : (mySubjects[0]?.id ?? "");
  const [type, setType] = useState<EvalType>("DS");
  const gradesQuery = useGrades({ classId, subjectId, type }, Boolean(classId && subjectId));
  const saveMutation = useSaveGrades();

  const key = `${classId}-${subjectId}-${type}`;
  const initial = useMemo(
    () =>
      Object.fromEntries(
        students.map((student) => [
          student.id,
          String(
            (gradesQuery.data ?? []).find(
              (grade) =>
                grade.studentId === student.id &&
                grade.subjectId === subjectId &&
                grade.type === type,
            )?.value ?? "",
          ),
        ]),
      ) as Record<string, string>,
    [gradesQuery.data, students, subjectId, type],
  );
  const [draft, setDraft] = useState<{ key: string; values: Record<string, string> }>({
    key: "",
    values: {},
  });
  const values = draft.key === key ? { ...initial, ...draft.values } : initial;
  const setValue = (id: string, value: string) =>
    setDraft((current) => ({
      key,
      values: { ...(current.key === key ? current.values : {}), [id]: value },
    }));
  const numbers = students
    .map((student) => parseFloat(values[student.id]))
    .filter((value) => isValidGrade(value));
  const isInvalid = (id: string) => values[id] !== "" && !isValidGrade(parseFloat(values[id]));
  const invalid = students.some((student) => isInvalid(student.id));
  const stats = {
    average: numbers.length
      ? numbers.reduce((sum, value) => sum + value, 0) / numbers.length
      : null,
    max: numbers.length ? Math.max(...numbers) : null,
    min: numbers.length ? Math.min(...numbers) : null,
  };
  const save = async () => {
    if (invalid) {
      toast.error("Certaines notes ne sont pas entre 0 et 20");
      return;
    }
    await saveMutation.mutateAsync({
      classId,
      subjectId,
      type,
      values: Object.fromEntries(
        students.map((student) => [
          student.id,
          values[student.id] === "" ? null : parseFloat(values[student.id]),
        ]),
      ),
    });
  };
  const refetch = () =>
    Promise.all([
      classesQuery.refetch(),
      subjectsQuery.refetch(),
      usersQuery.refetch(),
      gradesQuery.refetch(),
    ]);

  return {
    classes: classesQuery.data ?? [],
    mySubjects,
    classId,
    setClassId: setSelectedClassId,
    subjectId,
    setSubjectId: setSelectedSubjectId,
    type,
    setType,
    students,
    values,
    setValue,
    isInvalid,
    invalid,
    stats,
    save,
    isLoading:
      classesQuery.isPending ||
      subjectsQuery.isPending ||
      usersQuery.isPending ||
      (Boolean(classId && subjectId) && gradesQuery.isPending),
    error: classesQuery.error ?? subjectsQuery.error ?? usersQuery.error ?? gradesQuery.error,
    refetch,
    isSaving: saveMutation.isPending,
  };
}
