import type { Role } from "@/features/auth/types";
export interface SchoolUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  classId: string | null;
}
export interface UserFilters {
  classId?: string;
}
export interface CreateUserRequest {
  name: string;
  email: string;
  role: Exclude<Role, "PARENT">;
  classId?: string | null;
}
export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role?: Exclude<Role, "PARENT">;
  active?: boolean;
  classId?: string | null;
}
