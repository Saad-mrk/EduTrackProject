import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { useGrades } from "@/features/grades/hooks";
import { useRecordAttendance } from "@/features/absences/hooks";
import { server } from "@/test/msw/server";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("domain query and mutation hooks", () => {
  it("loads grades through the query hook", async () => {
    server.use(
      http.get("http://localhost/api/grades", () =>
        HttpResponse.json([
          { id: "g-1", studentId: "s-1", subjectId: "sub-1", type: "DS", value: 15.5 },
        ]),
      ),
    );
    const { result } = renderHook(() => useGrades({ classId: "class-1" }), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.[0].value).toBe(15.5);
  });

  it("records attendance and resolves the mutation", async () => {
    let requestBody: unknown;
    server.use(
      http.post("http://localhost/api/absences", async ({ request }) => {
        requestBody = await request.json();
        return new HttpResponse(null, { status: 201 });
      }),
    );
    const { result } = renderHook(() => useRecordAttendance(), { wrapper: createWrapper() });
    await act(async () => {
      await result.current.mutateAsync({
        classId: "class-1",
        subjectId: "sub-1",
        date: "2026-12-06",
        marks: { "student-1": "Absent" },
      });
    });
    expect(requestBody).toMatchObject({ classId: "class-1", marks: { "student-1": "Absent" } });
  });
});
