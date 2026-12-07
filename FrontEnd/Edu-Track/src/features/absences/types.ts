export type AbsenceKind = "Absent" | "Retard";
export type AbsenceStatus = "justifiée" | "non justifiée" | "en attente";
export type AttendanceMark = "Présent" | "Absent" | "Retard";

export interface Absence {
  id: string;
  studentId: string;
  subjectId: string;
  date: string;
  kind: AbsenceKind;
  status: AbsenceStatus;
  reason: string | null;
}

export interface AbsenceFilters {
  classId?: string;
  subjectId?: string;
  date?: string;
  studentId?: string;
}

export interface RecordAttendanceRequest {
  classId: string;
  subjectId: string;
  date: string;
  marks: Record<string, AttendanceMark>;
}

export interface DecideAbsenceRequest {
  id: string;
  approved: boolean;
}

export interface SubmitJustificationRequest {
  id: string;
  reason: string;
}
