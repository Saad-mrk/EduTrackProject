import type { User } from "@/models";
import { useAbsences } from "@/features/absences/hooks";
import { useAbsenceAnalytics } from "@/features/analytics/hooks";
import { useAuth } from "@/features/auth/hooks";
import { useClasses } from "@/features/classes/hooks";
import { useGrades } from "@/features/grades/hooks";
import { useSettings } from "@/features/settings/hooks";
import { useSubjects } from "@/features/subjects/hooks";
import { useUsers } from "@/features/users/hooks";
import { absenceAlert, mention, subjectAverage, weightedAverage } from "@/lib/grades";
import type { AdminOverview, StudentOverview, TeacherOverview } from "@/services/dashboard.service";

export type DashboardViewModel =
  | { kind: "admin"; overview: AdminOverview }
  | { kind: "teacher"; user: User; overview: TeacherOverview }
  | { kind: "student"; user: User; overview: StudentOverview }
  | { kind: "loading" }
  | { kind: "error"; message: string; retry: () => void };

const MONTH_NAMES = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];

export function useDashboardViewModel(): DashboardViewModel {
  const { user: authUser } = useAuth();
  const isAdmin = authUser?.role === "ADMIN";
  const isTeacher = authUser?.role === "TEACHER";
  const isLearner = authUser?.role === "STUDENT" || authUser?.role === "PARENT";
  const classesQuery = useClasses();
  const subjectsQuery = useSubjects();
  const settingsQuery = useSettings();
  const usersQuery = useUsers({}, isAdmin);
  const analyticsQuery = useAbsenceAnalytics(isAdmin || isTeacher);
  const gradesQuery = useGrades({}, isAdmin || isLearner);
  const absencesQuery = useAbsences({}, Boolean(authUser));

  if (!authUser) return { kind: "loading" };

  const error = classesQuery.error
    ?? subjectsQuery.error
    ?? settingsQuery.error
    ?? (isAdmin ? usersQuery.error ?? analyticsQuery.error ?? gradesQuery.error : null)
    ?? (isTeacher ? analyticsQuery.error : null)
    ?? (isLearner ? gradesQuery.error ?? absencesQuery.error : null);
  const retry = () => {
    void Promise.all([
      classesQuery.refetch(),
      subjectsQuery.refetch(),
      settingsQuery.refetch(),
      isAdmin ? usersQuery.refetch() : Promise.resolve(null),
      isAdmin || isTeacher ? analyticsQuery.refetch() : Promise.resolve(null),
      isAdmin || isLearner ? gradesQuery.refetch() : Promise.resolve(null),
      isLearner ? absencesQuery.refetch() : Promise.resolve(null),
    ]);
  };
  if (error) return { kind: "error", message: error.message, retry };
  const isLoading = classesQuery.isPending || subjectsQuery.isPending || settingsQuery.isPending
    || (isAdmin && (usersQuery.isPending || analyticsQuery.isPending || gradesQuery.isPending))
    || (isTeacher && analyticsQuery.isPending)
    || (isLearner && (gradesQuery.isPending || absencesQuery.isPending));
  if (isLoading) return { kind: "loading" };

  const classes = classesQuery.data ?? [];
  const subjects = subjectsQuery.data ?? [];
  const threshold = settingsQuery.data?.threshold ?? 5;

  if (isAdmin) {
    const users = usersQuery.data ?? [];
    const grades = gradesQuery.data ?? [];
    const students = users.filter((candidate) => candidate.role === "STUDENT");
    const averages = students.map((student) => {
      const rows = subjects.map((subject) => ({
        subject,
        grades: grades.filter((grade) => grade.studentId === student.id && grade.subjectId === subject.id),
      })).map((row) => ({ ...row, avg: subjectAverage(row.grades) }));
      return { student, average: weightedAverage(rows.map((row) => ({ avg: row.avg, coef: row.subject.coef }))) };
    });
    const perClass = classes.map((classroom) => {
      const classAverages = averages.filter((item) => item.student.classId === classroom.id);
      const valid = classAverages.map((item) => item.average).filter((average): average is number => average !== null);
      return { name: classroom.name, moy: valid.length ? +((valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(2)) : 0 };
    });
    const mentions: Record<string, number> = {};
    averages.forEach(({ average }) => {
      const label = mention(average);
      mentions[label] = (mentions[label] ?? 0) + 1;
    });
    const allAbsences = analyticsQuery.data?.absences ?? [];
    const monthKeys = [...new Set(allAbsences.map((absence) => absence.date.slice(0, 7)))].sort().slice(-6);
    const months = monthKeys.map((key) => ({
      mois: `${MONTH_NAMES[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`,
      absences: allAbsences.filter((absence) => absence.date.startsWith(key)).length,
    }));
    const absenceRate = ((allAbsences.length / Math.max(1, students.length * 60)) * 100).toFixed(1);
    return {
      kind: "admin",
      overview: {
        studentsCount: students.length,
        teachersCount: users.filter((candidate) => candidate.role === "TEACHER").length,
        classesCount: classes.length,
        absenceRate,
        perClass,
        mentions,
        months,
      },
    };
  }

  if (isTeacher) {
    const teacherSubjects = subjects.filter((subject) => subject.teacherId === authUser.id);
    const pendingCount = (analyticsQuery.data?.absences ?? []).filter((absence) => absence.status === "en attente").length;
    return {
      kind: "teacher",
      user: { ...authUser, classId: authUser.classId ?? undefined, childId: authUser.childId ?? undefined },
      overview: { subjects: teacherSubjects, classesCount: classes.length, pendingCount },
    };
  }

  const studentId = authUser.role === "STUDENT" ? authUser.id : authUser.childId;
  if (!studentId) return { kind: "error", message: "Le compte parent n’est pas associé à un élève.", retry };
  const grades = (gradesQuery.data ?? []).filter((grade) => grade.studentId === studentId);
  const rows = subjects.map((subject) => {
    const subjectGrades = grades.filter((grade) => grade.subjectId === subject.id);
    return { subject, grades: subjectGrades, avg: subjectAverage(subjectGrades) };
  }).filter((row) => row.grades.length > 0);
  const general = weightedAverage(rows.map((row) => ({ avg: row.avg, coef: row.subject.coef })));
  const student: User = authUser.role === "STUDENT"
    ? { ...authUser, classId: authUser.classId ?? undefined, childId: authUser.childId ?? undefined }
    : { id: studentId, name: "Votre enfant", email: "", role: "STUDENT", active: true, classId: classes[0]?.id };
  const studentAbsences = (absencesQuery.data ?? []).filter((absence) => absence.studentId === studentId);
  const unjustified = studentAbsences.filter((absence) => absence.status === "non justifiée").length;
  return {
    kind: "student",
    user: { ...authUser, classId: authUser.classId ?? undefined, childId: authUser.childId ?? undefined },
    overview: {
      student,
      classLabel: classes.find((classroom) => classroom.id === student.classId)?.name,
      general,
      mention: mention(general),
      rank: undefined,
      classmatesCount: 0,
      unjustified,
      threshold,
      alert: absenceAlert(unjustified, threshold - 1),
      rows,
    },
  };
}
