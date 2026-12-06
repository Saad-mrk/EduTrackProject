import type { Role, User } from "@/data/seed";
import { apiRequest, endpoints } from "@/services/api-client";

export interface CreateUserInput {
  name: string;
  email: string;
  role: Role;
}

export interface UsersService {
  list(): Promise<User[]>;
  create(input: CreateUserInput): Promise<User>;
  setActive(id: string, active: boolean): Promise<void>;
  remove(id: string): Promise<void>;
}

function mapUser(u: any): User {
  return { id: String(u.id), name: u.name, email: u.email, role: u.role as Role, active: u.active, classId: u.classId ? String(u.classId) : undefined, childId: u.childId ? String(u.childId) : undefined };
}

export const usersService: UsersService = {
  async list() { const res = await apiRequest<any[]>(endpoints.users.list); return res.map(mapUser); },
  async create(input) { const res = await apiRequest<any>(endpoints.users.create, { method: "POST", body: input }); return mapUser(res); },
  async setActive(id, active) { await apiRequest(endpoints.users.update(id), { method: "PUT", body: { active } }); },
  async remove(id) { await apiRequest(endpoints.users.remove(id), { method: "DELETE" }); },
};
