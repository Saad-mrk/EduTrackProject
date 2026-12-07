import type { Subject } from "@/data/seed";
import { subjectsApi } from "@/features/subjects/api";
import type { CreateSubjectRequest } from "@/features/subjects/types";
export type CreateSubjectInput = CreateSubjectRequest;

export interface SubjectsService {
  list(): Promise<Subject[]>;
  create(input: CreateSubjectRequest): Promise<Subject>;
  remove(id: string): Promise<void>;
}
export const subjectsService: SubjectsService = {
  list: () => subjectsApi.list(),
  create: (input) => subjectsApi.create(input),
  remove: (id) => subjectsApi.remove(id),
};
