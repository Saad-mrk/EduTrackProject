import type { Absence } from "@/models";
import { apiRequest, endpoints } from "@/services/api-client";

export type AttendanceMark = "Présent" | "Absent" | "Retard";

export interface RecordAttendanceInput {
  classId: string;
  subjectId: string;
  date: string;
  marks: Record<string, AttendanceMark>;
}

export interface AttendanceService {
  list(params?: { classId?: string; subjectId?: string; date?: string; studentId?: string }): Promise<Absence[]>;
  record(input: RecordAttendanceInput): Promise<void>;
  decide(id: string, approved: boolean): Promise<void>;
  submitJustification(id: string, reason: string): Promise<void>;
}

function mapAbs(a: any): Absence {
  return { id: String(a.id), studentId: String(a.studentId), subjectId: String(a.subjectId), date: a.date, kind: a.kind, status: a.status, reason: a.reason ?? undefined };
}

export const attendanceService: AttendanceService = {
  async list(params) {
    const sp = new URLSearchParams();
    if (params?.classId) sp.set("classId", params.classId);
    if (params?.subjectId) sp.set("subjectId", params.subjectId);
    if (params?.date) sp.set("date", params.date);
    if (params?.studentId) sp.set("studentId", params.studentId);
    const qs = sp.toString();
    const res = await apiRequest<any[]>(`${endpoints.attendance.list}${qs ? `?${qs}` : ""}`);
    return res.map(mapAbs);
  },
  async record(input) {
    await apiRequest(endpoints.attendance.record, { method: "POST", body: input });
  },
  async decide(id, approved) {
    await apiRequest(endpoints.attendance.decide(id), { method: "POST", body: { approved } });
  },
  async submitJustification(id, reason) {
    await apiRequest(endpoints.attendance.justify(id), { method: "POST", body: { reason } });
  },
};
