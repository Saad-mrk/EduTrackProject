import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Role } from "@/models";
import type { CreateUserRequest } from "@/features/users/types";
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from "@/features/users/hooks";

export const ROLES: Role[] = ["ADMIN", "TEACHER", "STUDENT", "PARENT"];
export const CREATABLE_ROLES: Exclude<Role, "PARENT">[] = ["ADMIN", "TEACHER", "STUDENT"];
const PAGE_SIZE = 10;

export function useUsersViewModel() {
  const query = useUsers();
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();
  const [q, setQ] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Omit<CreateUserRequest, "classId">>({
    name: "",
    email: "",
    role: "STUDENT",
  });

  const list = useMemo(
    () =>
      (query.data ?? []).filter(
        (user) =>
          (!role || user.role === role) &&
          (user.name + user.email).toLowerCase().includes(q.toLowerCase()),
      ),
    [query.data, role, q],
  );
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const pageItems = list.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const search = (value: string) => {
    setQ(value);
    setPage(0);
  };
  const filterRole = (value: Role | "") => {
    setRole(value);
    setPage(0);
  };
  const create = async () => {
    if (form.name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(form.email)) {
      toast.error("Nom ou e-mail invalide");
      return;
    }
    await createMutation.mutateAsync(form);
    setOpen(false);
    setForm({ name: "", email: "", role: "STUDENT" });
  };
  const toggleActive = (id: string, active: boolean) =>
    updateMutation.mutate({ id, input: { active } });
  const remove = (id: string, name: string) => {
    if (!confirm(`Supprimer ${name} ?`)) return;
    deleteMutation.mutate(id);
  };

  return {
    list,
    pageItems,
    pages,
    page,
    setPage,
    q,
    search,
    role,
    filterRole,
    open,
    setOpen,
    form,
    setForm,
    create,
    toggleActive,
    remove,
    isLoading: query.isPending,
    error: query.error,
    refetch: query.refetch,
  };
}
