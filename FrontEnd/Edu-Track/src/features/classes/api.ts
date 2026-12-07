import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { classesSchema } from "@/features/classes/schemas";
import type { SchoolClass } from "@/features/classes/types";
export const classesApi = {
  async list(signal?: AbortSignal): Promise<SchoolClass[]> {
    return parseApiResponse(
      classesSchema,
      await apiRequest<unknown>(endpoints.classes.list, { signal }),
    );
  },
};
