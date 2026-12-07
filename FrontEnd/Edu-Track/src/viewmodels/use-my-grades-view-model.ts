import { useState } from "react";
import { useAuth } from "@/features/auth/hooks";
import { useGrades } from "@/features/grades/hooks";
import { useSubjects } from "@/features/subjects/hooks";
import { mention, subjectAverage, weightedAverage } from "@/lib/grades";

export function useMyGradesViewModel() {
  const { user } = useAuth();
  const [semester, setSemester] = useState<1 | 2>(1);
  const studentId =
    user?.role === "STUDENT"
      ? user.id
      : user?.role === "PARENT"
        ? (user.childId ?? undefined)
        : undefined;
  const enabled = Boolean(user && (user.role === "STUDENT" || studentId));
  const gradesQuery = useGrades({ studentId }, enabled);
  const subjectsQuery = useSubjects();
  const grades = (gradesQuery.data ?? []).filter((grade) => grade.studentId === studentId);
  const rows = (subjectsQuery.data ?? [])
    .filter((subject) => subject.semester === semester)
    .map((subject) => {
      const subjectGrades = grades.filter((grade) => grade.subjectId === subject.id);
      return { subject, grades: subjectGrades, avg: subjectAverage(subjectGrades) };
    })
    .filter((row) => row.grades.length > 0);
  const general = weightedAverage(rows.map((row) => ({ avg: row.avg, coef: row.subject.coef })));

  return {
    student: user,
    semester,
    setSemester,
    rows,
    general,
    mention: mention(general),
    isParentLinked: user?.role !== "PARENT" || Boolean(user.childId),
    isLoading: enabled && (gradesQuery.isPending || subjectsQuery.isPending),
    error: gradesQuery.error ?? subjectsQuery.error,
    refetch: async () => Promise.all([gradesQuery.refetch(), subjectsQuery.refetch()]),
  };
}
