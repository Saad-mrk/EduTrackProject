import { apiRequest, endpoints } from "@/services/api-client";

export interface SettingsService {
  getThreshold(): Promise<number>;
  setThreshold(value: number): Promise<void>;
  resetAll(): Promise<void>;
}

export const settingsService: SettingsService = {
  async getThreshold() {
    const res = await apiRequest<{ threshold: number }>(endpoints.settings.get);
    return res.threshold;
  },
  async setThreshold(value) {
    await apiRequest(endpoints.settings.update, { method: "PUT", body: { threshold: value } });
  },
  async resetAll() {
    // No server equivalent specified; keep as no-op or throw. For now no-op to avoid breaking UI.
  },
};
