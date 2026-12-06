import { apiRequest, endpoints } from "@/services/api-client";
import type { Klass } from "@/data/seed";

export interface ClassesService { list(): Promise<Klass[]>; }

export const classesService: ClassesService = {
  async list() { return apiRequest<Klass[]>(endpoints.classes.list); },
};
