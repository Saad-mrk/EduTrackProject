import type { Absence } from "@/models";
import { absencesApi } from "@/features/absences/api";
import type { AbsenceFilters, AttendanceMark } from "@/features/absences/types";

export type { AttendanceMark } from "@/features/absences/types";
export interface RecordAttendanceInput {
  classId: string;
  subjectId: string;
  date: string;
  marks: Record<string, AttendanceMark>;
}
export interface AttendanceService {
  list(params?: AbsenceFilters): Promise<Absence[]>;
  record(input: RecordAttendanceInput): Promise<void>;
  decide(id: string, approved: boolean): Promise<void>;
  submitJustification(id: string, reason: string): Promise<void>;
}
export const attendanceService: AttendanceService = {
  async list(params) {
    return (await absencesApi.list(params)).map(({ reason, ...absence }) => ({
      ...absence,
      reason: reason ?? undefined,
    }));
  },
  record: (input) => absencesApi.record(input),
  decide: async (id, approved) => {
    await absencesApi.decide({ id, approved });
  },
  submitJustification: async (id, reason) => {
    await absencesApi.justify({ id, reason });
  },
};
