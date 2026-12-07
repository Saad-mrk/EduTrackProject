import { useState } from "react";
import { toast } from "sonner";
import { uid } from "@/data/local-database";
import { DAYS, SLOTS, type Session } from "@/models";
import { useAuth } from "@/features/auth/hooks";
import { useClasses } from "@/features/classes/hooks";
import { useSubjects } from "@/features/subjects/hooks";
import { useUsers } from "@/features/users/hooks";
import {
  useTimetable,
  useSaveTimetableSession,
  useDeleteTimetableSession,
} from "@/features/timetable/hooks";

export function useTimetableViewModel() {
  const { user: session } = useAuth();
  const classesQuery = useClasses();
  const subjectsQuery = useSubjects();
  const usersQuery = useUsers({}, session?.role === "ADMIN");
  const timetableQuery = useTimetable();
  const saveMutation = useSaveTimetableSession();
  const deleteMutation = useDeleteTimetableSession();
  const classes = classesQuery.data ?? [];
  const subjects = subjectsQuery.data ?? [];
  const users = usersQuery.data ?? [];
  const all = timetableQuery.data ?? [];
  const isAdmin = session?.role === "ADMIN";
  const isTeacher = session?.role === "TEACHER";
  const ownClass =
    session?.role === "STUDENT"
      ? session.classId
      : session?.role === "PARENT"
        ? classes[0]?.id
        : undefined;
  const defaultClassId = ownClass ?? (isTeacher ? "mine" : (classes[0]?.id ?? ""));
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const classId = selectedClassId ?? defaultClassId;
  const [day, setDay] = useState<number | "all">("all");
  const [edit, setEdit] = useState<Session | null>(null);

  const canEdit = isAdmin && classId !== "mine";
  const sessions = all.filter((item) =>
    classId === "mine" ? item.teacherId === session?.id : item.classId === classId,
  );
  const today = (new Date().getDay() + 6) % 7;

  const subjectName = (id: string) => subjects.find((subject) => subject.id === id)?.name ?? "";
  const teacherName = (id: string) => {
    if (session?.id === id) return session.name;
    return users.find((user) => user.id === id)?.name ?? "";
  };
  const className = (id: string) => classes.find((klass) => klass.id === id)?.name ?? "";
  const blank = (targetDay: number, targetSlot: number): Session => {
    const subject = subjects[0];
    return {
      id: `new-${uid()}`,
      classId,
      day: targetDay,
      slot: targetSlot,
      subjectId: subject?.id ?? "",
      teacherId: subject?.teacherId ?? "",
      room: "",
    };
  };
  const addAt = (targetDay: number, targetSlot: number) => setEdit(blank(targetDay, targetSlot));
  const openNew = () => setEdit(blank(day === "all" ? 0 : day, 0));
  const openEdit = (item: Session) => setEdit(item);

  const submit = async (next: Session) => {
    const clash = all.find(
      (item) =>
        item.id !== next.id &&
        item.day === next.day &&
        item.slot === next.slot &&
        (item.classId === next.classId || item.teacherId === next.teacherId),
    );
    if (clash) {
      toast.error(
        clash.classId === next.classId
          ? "Cette classe a déjà un cours sur ce créneau."
          : "Cet enseignant a déjà un cours sur ce créneau.",
      );
      return;
    }
    const payload = next.id.startsWith("new-") ? { ...next, id: uid() } : next;
    await saveMutation.mutateAsync(payload);
    setEdit(null);
  };
  const remove = async (item: Session) => {
    if (
      !confirm(
        `Supprimer ${subjectName(item.subjectId)} (${DAYS[item.day]}, ${SLOTS[item.slot]}) ?`,
      )
    ) {
      return;
    }
    await deleteMutation.mutateAsync(item.id);
    setEdit(null);
  };

  return {
    user: session,
    classes,
    subjects,
    teachers: users
      .filter((user) => user.role === "TEACHER")
      .map((user) => ({ ...user, classId: user.classId ?? undefined })),
    ownClass,
    isAdmin,
    isTeacher,
    classId,
    setClassId: setSelectedClassId,
    day,
    setDay,
    days: DAYS,
    slots: SLOTS,
    sessions,
    today,
    canEdit,
    edit,
    isNew: edit ? edit.id.startsWith("new-") : false,
    openNew,
    openEdit,
    addAt,
    closeEdit: () => setEdit(null),
    submit,
    remove,
    isLoading:
      classesQuery.isPending ||
      subjectsQuery.isPending ||
      timetableQuery.isPending ||
      (session?.role === "ADMIN" && usersQuery.isPending),
    error: classesQuery.error ?? subjectsQuery.error ?? timetableQuery.error ?? usersQuery.error,
    refetch: () =>
      Promise.all([
        classesQuery.refetch(),
        subjectsQuery.refetch(),
        timetableQuery.refetch(),
        usersQuery.refetch(),
      ]),
    isSaving: saveMutation.isPending || deleteMutation.isPending,
    subjectName,
    teacherName,
    className,
  };
}
