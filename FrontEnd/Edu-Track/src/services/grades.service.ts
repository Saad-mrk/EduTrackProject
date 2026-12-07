import type { EvalType, Grade } from "@/models";
import { gradesApi } from "@/features/grades/api";
import type { GradeFilters } from "@/features/grades/types";

export interface GradesService {
  list(classId?: string, subjectId?: string, type?: EvalType, studentId?: string): Promise<Grade[]>;
  save(
    classId: string,
    subjectId: string,
    type: EvalType,
    values: Record<string, number | null>,
  ): Promise<void>;
}
export const gradesService: GradesService = {
  list: (classId, subjectId, type, studentId) =>
    gradesApi.list({ classId, subjectId, type, studentId } satisfies GradeFilters),
  save: (classId, subjectId, type, values) => gradesApi.save({ classId, subjectId, type, values }),
};
