import type { EvalType, Grade } from "@/models";
import { apiRequest, endpoints } from "@/services/api-client";

export interface GradesService {
  list(classId?: string, subjectId?: string, type?: EvalType): Promise<Grade[]>;
  save(classId: string, subjectId: string, type: EvalType, values: Record<string, number | null>): Promise<void>;
}

export const gradesService: GradesService = {
  async list(classId, subjectId, type) {
    const params = new URLSearchParams();
    if (classId) params.set("classId", classId);
    if (subjectId) params.set("subjectId", subjectId);
    if (type) params.set("type", type);
    const qs = params.toString();
    const res = await apiRequest<any[]>(`${endpoints.grades.list}${qs ? `?${qs}` : ""}`);
    return res.map((g: any) => ({ id: String(g.id), studentId: String(g.studentId), subjectId: String(g.subjectId), type: g.type as EvalType, value: Number(g.value) }));
  },
  async save(classId, subjectId, type, values) {
    await apiRequest(endpoints.grades.save, { method: "POST", body: { classId, subjectId, type, values } });
  },
};
