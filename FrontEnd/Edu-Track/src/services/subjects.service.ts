import type { Subject } from "@/data/seed";
import { apiRequest, endpoints } from "@/services/api-client";

export interface CreateSubjectInput { name: string; coef: number; semester: 1 | 2; teacherId: string; }
export interface SubjectsService { list(): Promise<Subject[]>; create(input: CreateSubjectInput): Promise<Subject>; remove(id: string): Promise<void>; }

export const subjectsService: SubjectsService = {
  async list() { return apiRequest<Subject[]>(endpoints.subjects.list); },
  async create(input) { return apiRequest<Subject>(endpoints.subjects.create, { method: "POST", body: input }); },
  async remove(id) { await apiRequest(endpoints.subjects.remove(id), { method: "DELETE" }); },
};
