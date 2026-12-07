import type { Role, User } from "@/data/seed";
import { usersApi } from "@/features/users/api";
import type { CreateUserRequest } from "@/features/users/types";

export interface CreateUserInput {
  name: string;
  email: string;
  role: Exclude<Role, "PARENT">;
}
export interface UsersService {
  list(): Promise<User[]>;
  create(input: CreateUserInput): Promise<User>;
  setActive(id: string, active: boolean): Promise<void>;
  remove(id: string): Promise<void>;
}
const mapUser = (user: Awaited<ReturnType<typeof usersApi.list>>[number]): User => ({
  ...user,
  classId: user.classId ?? undefined,
});
export const usersService: UsersService = {
  async list() {
    return (await usersApi.list()).map(mapUser);
  },
  async create(input) {
    const request: CreateUserRequest = { ...input };
    return mapUser(await usersApi.create(request));
  },
  async setActive(id, active) {
    await usersApi.update(id, { active });
  },
  remove: (id) => usersApi.remove(id),
};
