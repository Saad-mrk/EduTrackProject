import type { EvalType } from "@/lib/grades";
export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  type: EvalType;
  value: number;
}
export interface GradeFilters {
  classId?: string;
  subjectId?: string;
  type?: EvalType;
  studentId?: string;
}
export interface BulkGradesRequest {
  classId: string;
  subjectId: string;
  type: EvalType;
  values: Record<string, number | null>;
}
