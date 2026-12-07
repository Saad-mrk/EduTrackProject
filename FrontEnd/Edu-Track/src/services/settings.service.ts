import { settingsApi } from "@/features/settings/api";
export interface SettingsService {
  getThreshold(): Promise<number>;
  setThreshold(value: number): Promise<void>;
  resetAll(): Promise<void>;
}
export const settingsService: SettingsService = {
  async getThreshold() {
    return (await settingsApi.get()).threshold;
  },
  async setThreshold(value) {
    await settingsApi.update({ threshold: Math.max(1, value) });
  },
  async resetAll() {
    /* No reset endpoint exists in the server API. */
  },
};
