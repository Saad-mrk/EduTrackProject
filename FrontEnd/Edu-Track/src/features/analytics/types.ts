import type { Absence } from "@/features/absences/types";
import type { SchoolClass } from "@/features/classes/types";
import type { Subject } from "@/features/subjects/types";
import type { SchoolUser } from "@/features/users/types";
export interface AbsenceAnalytics {
  absences: Absence[];
  classes: SchoolClass[];
  subjects: Subject[];
  users: SchoolUser[];
}
