import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { authToken } from "@/lib/api/auth-token";
import type { Absence } from "@/features/absences/types";
import { MyAbsences } from "@/routes/_app.mes-absences";
import { server } from "@/test/msw/server";

const user = {
  id: "student-1",
  name: "Amine Élève",
  email: "amine@example.com",
  role: "STUDENT",
  active: true,
  classId: "class-1",
};
const absence: Absence = {
  id: "absence-1",
  studentId: "student-1",
  subjectId: "subject-1",
  date: "2026-12-01",
  kind: "Absent",
  status: "non justifiée",
  reason: null,
};

function renderScreen() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MyAbsences />
    </QueryClientProvider>,
  );
}

describe("Absences acceptance flow", () => {
  it("recovers from a load error and submits a justification", async () => {
    authToken.setAccessToken("access-token");
    let absencesReads = 0;
    let submittedReason = "";
    let currentAbsence: Absence = absence;
    server.use(
      http.get("http://localhost/api/auth/session", () => HttpResponse.json(user)),
      http.get("http://localhost/api/absences", async () => {
        absencesReads += 1;
        if (absencesReads === 1) await new Promise((resolve) => setTimeout(resolve, 25));
        return absencesReads === 1
          ? HttpResponse.json({ message: "Service temporairement indisponible" }, { status: 503 })
          : HttpResponse.json([currentAbsence]);
      }),
      http.get("http://localhost/api/subjects", () =>
        HttpResponse.json([
          { id: "subject-1", name: "Mathématiques", coef: 2, semester: 1, teacherId: "teacher-1" },
        ]),
      ),
      http.get("http://localhost/api/settings", () => HttpResponse.json({ threshold: 5 })),
      http.post("http://localhost/api/absences/absence-1/justification", async ({ request }) => {
        const body = (await request.json()) as { reason: string };
        submittedReason = body.reason;
        currentAbsence = { ...absence, status: "en attente", reason: body.reason };
        return HttpResponse.json(currentAbsence);
      }),
    );

    renderScreen();
    expect(await screen.findByLabelText("Chargement des absences")).toBeInTheDocument();
    expect(
      await screen.findByText("Une erreur serveur est survenue. Réessayez plus tard."),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(await screen.findByText(/Mathématiques/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Justifier" }));
    fireEvent.change(screen.getByPlaceholderText("Motif de l'absence"), {
      target: { value: "Rendez-vous médical" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));

    await waitFor(() => expect(submittedReason).toBe("Rendez-vous médical"));
    await waitFor(() => expect(screen.getByText("en attente")).toBeInTheDocument());
    expect(absencesReads).toBeGreaterThanOrEqual(2);
  });
});
