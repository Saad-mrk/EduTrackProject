import { describe, expect, it } from "vitest";
import { absenceSchema, recordAttendanceSchema } from "@/features/absences/schemas";

describe("absence wire schemas", () => {
  it("accepts the API's camelCase absence DTO", () => {
    expect(
      absenceSchema.parse({
        id: "abs-1",
        studentId: "student-1",
        subjectId: "subject-1",
        date: "2026-12-01",
        kind: "Retard",
        status: "en attente",
        reason: "Bus en retard",
      }).kind,
    ).toBe("Retard");
  });

  it("rejects invalid attendance values and date strings", () => {
    expect(
      recordAttendanceSchema.safeParse({
        classId: "class-1",
        subjectId: "subject-1",
        date: "not-a-date",
        marks: { student: "Excusé" },
      }).success,
    ).toBe(false);
  });
});
