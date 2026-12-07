import type { Klass } from "@/data/seed";
import { classesApi } from "@/features/classes/api";

export interface ClassesService {
  list(): Promise<Klass[]>;
}
export const classesService: ClassesService = { list: () => classesApi.list() };
