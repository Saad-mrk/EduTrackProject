export interface Subject {
  id: string;
  name: string;
  coef: number;
  semester: 1 | 2;
  teacherId: string;
}
export type CreateSubjectRequest = Omit<Subject, "id">;
