import { createFileRoute } from "@tanstack/react-router";
import { requireRoles } from "@/features/auth/guards";
import { Download } from "lucide-react";
import { PageHeader, Panel, fmt } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyGradesViewModel } from "@/viewmodels/use-my-grades-view-model";

export const Route = createFileRoute("/_app/mes-notes")({
  beforeLoad: requireRoles("STUDENT", "PARENT"),
  head: () => ({
    meta: [
      { title: "Mes notes – EduTrack" },
      { name: "description", content: "Relevé de notes" },
      { property: "og:title", content: "Mes notes – EduTrack" },
      { property: "og:description", content: "Notes et moyennes" },
    ],
  }),
  component: MyGrades,
});

function MyGrades() {
  const {
    student,
    semester,
    setSemester,
    rows,
    general,
    mention,
    isLoading,
    error,
    refetch,
    isParentLinked,
  } = useMyGradesViewModel();
  if (!student) return null;
  if (student.role === "PARENT" && !isParentLinked)
    return (
      <>
        <PageHeader title="Notes de votre enfant" />
        <Panel>
          <p className="text-sm text-muted-foreground">
            Le compte parent n’est pas encore associé à un élève.
          </p>
        </Panel>
      </>
    );

  return (
    <>
      <PageHeader
        title={`Notes de ${student.role === "PARENT" ? "votre enfant" : student.name}`}
        desc={`Moyenne S${semester} : ${fmt(general)} · ${mention}`}
        action={
          <Button variant="outline" onClick={() => window.print()}>
            <Download className="h-4 w-4" /> Relevé PDF
          </Button>
        }
      />
      <div className="mb-4 flex gap-2">
        {([1, 2] as const).map((value) => (
          <Button
            key={value}
            size="sm"
            variant={semester === value ? "default" : "outline"}
            onClick={() => setSemester(value)}
          >
            Semestre {value}
          </Button>
        ))}
      </div>
      <Panel>
        {isLoading ? (
          <div className="space-y-3" aria-label="Chargement des notes">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex items-center justify-between gap-4 text-sm">
            <span className="text-destructive">
              {error instanceof Error ? error.message : "Impossible de charger les notes."}
            </span>
            <Button variant="outline" onClick={() => void refetch()}>
              Réessayer
            </Button>
          </div>
        ) : !rows.length ? (
          <p className="text-sm text-muted-foreground">Aucune note pour ce semestre.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr>
                <th className="py-2">Matière</th>
                <th>Coef</th>
                <th>DS</th>
                <th>TP</th>
                <th>Examen</th>
                <th>Moyenne</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row) => (
                <tr key={row.subject.id}>
                  <td className="py-2 font-medium">{row.subject.name}</td>
                  <td>{row.subject.coef}</td>
                  {(["DS", "TP", "Examen"] as const).map((type) => (
                    <td key={type}>
                      {row.grades.find((grade) => grade.type === type)?.value ?? "—"}
                    </td>
                  ))}
                  <td
                    className={`font-semibold ${(row.avg ?? 0) < 10 ? "text-destructive" : "text-success"}`}
                  >
                    {fmt(row.avg)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </>
  );
}
