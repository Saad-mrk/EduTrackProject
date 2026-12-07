import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import {
  createUserSchema,
  updateUserSchema,
  userSchema,
  usersSchema,
} from "@/features/users/schemas";
import type { CreateUserRequest, SchoolUser, UpdateUserRequest, UserFilters } from "@/features/users/types";
export const usersApi = {
  async list(filters: UserFilters = {}, signal?: AbortSignal): Promise<SchoolUser[]> {
    const params = new URLSearchParams();
    if (filters.classId) params.set("classId", filters.classId);
    const query = params.toString();
    return parseApiResponse(
      usersSchema,
      await apiRequest<unknown>(`${endpoints.users.list}${query ? `?${query}` : ""}`, { signal }),
    );
  },
  async create(input: CreateUserRequest): Promise<SchoolUser> {
    return parseApiResponse(
      userSchema,
      await apiRequest<unknown>(endpoints.users.create, {
        method: "POST",
        body: createUserSchema.parse(input),
      }),
    );
  },
  async update(id: string, input: UpdateUserRequest): Promise<SchoolUser> {
    return parseApiResponse(
      userSchema,
      await apiRequest<unknown>(endpoints.users.byId(id), {
        method: "PUT",
        body: updateUserSchema.parse(input),
      }),
    );
  },
  async remove(id: string): Promise<void> {
    await apiRequest<void>(endpoints.users.byId(id), { method: "DELETE" });
  },
};
