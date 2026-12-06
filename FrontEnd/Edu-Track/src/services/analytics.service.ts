import { apiRequest, endpoints } from "@/services/api-client";
import type { Absence, Klass, Subject, User } from "@/models";

export interface AbsenceAnalysisData {
  absences: Absence[];
  classes: Klass[];
  subjects: Subject[];
  users: User[];
}

export interface AnalyticsService {
  absenceData(): Promise<AbsenceAnalysisData>;
}

export const analyticsService: AnalyticsService = {
  async absenceData() { return apiRequest<AbsenceAnalysisData>(endpoints.analytics.absences); },
};
