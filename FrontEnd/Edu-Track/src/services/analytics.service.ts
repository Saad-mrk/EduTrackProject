import type { Absence, Klass, Subject, User } from "@/models";
import { analyticsApi } from "@/features/analytics/api";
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
  async absenceData() {
    const data = await analyticsApi.absences();
    return {
      absences: data.absences.map(({ reason, ...absence }) => ({
        ...absence,
        reason: reason ?? undefined,
      })),
      classes: data.classes,
      subjects: data.subjects,
      users: data.users.map(({ classId, ...user }) => ({ ...user, classId: classId ?? undefined })),
    };
  },
};
