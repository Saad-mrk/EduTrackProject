import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { createSubjectSchema, subjectSchema, subjectsSchema } from "@/features/subjects/schemas";
import type { CreateSubjectRequest, Subject } from "@/features/subjects/types";
export const subjectsApi = {
  async list(signal?: AbortSignal): Promise<Subject[]> {
    return parseApiResponse(
      subjectsSchema,
      await apiRequest<unknown>(endpoints.subjects.list, { signal }),
    );
  },
  async create(input: CreateSubjectRequest): Promise<Subject> {
    return parseApiResponse(
      subjectSchema,
      await apiRequest<unknown>(endpoints.subjects.create, {
        method: "POST",
        body: createSubjectSchema.parse(input),
      }),
    );
  },
  async remove(id: string): Promise<void> {
    await apiRequest<void>(endpoints.subjects.byId(id), { method: "DELETE" });
  },
};
