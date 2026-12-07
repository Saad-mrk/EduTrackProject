import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { settingsSchema } from "@/features/settings/schemas";
import type { Settings } from "@/features/settings/types";
export const settingsApi = {
  async get(signal?: AbortSignal): Promise<Settings> {
    return parseApiResponse(
      settingsSchema,
      await apiRequest<unknown>(endpoints.settings, { signal }),
    );
  },
  async update(settings: Settings): Promise<Settings> {
    return parseApiResponse(
      settingsSchema,
      await apiRequest<unknown>(endpoints.settings, { method: "PUT", body: settings }),
    );
  },
};
