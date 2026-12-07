import { createFileRoute } from "@tanstack/react-router";
import { requireRoles } from "@/features/auth/guards";
import { PageHeader, Panel } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { AbsStatus } from "@/models";
import { useMyAbsencesViewModel } from "@/viewmodels/use-my-absences-view-model";

export const Route = createFileRoute("/_app/mes-absences")({
  beforeLoad: requireRoles("STUDENT", "PARENT"),
  head: () => ({
    meta: [
      { title: "Absences – EduTrack" },
      { name: "description", content: "Absences et justificatifs" },
      { property: "og:title", content: "Absences – EduTrack" },
      { property: "og:description", content: "Suivi des absences" },
    ],
  }),
  component: MyAbsences,
});

const TONE: Record<AbsStatus, string> = {
  justifiée: "bg-success/15 text-success",
  "non justifiée": "bg-destructive/10 text-destructive",
  "en attente": "bg-warning/15 text-warning",
};

export function MyAbsences() {
  const {
    user,
    list,
    canJustify,
    threshold,
    subjects,
    target,
    openJustify,
    close,
    reason,
    setReason,
    submit,
    isLoading,
    error,
    refetch,
    isSubmitting,
    hasParentLink,
  } = useMyAbsencesViewModel();

  if (!user) return null;

  return (
    <>
      <PageHeader
        title={`Absences de ${user.role === "PARENT" ? "votre enfant" : user.name}`}
        desc={`${list.filter((absence) => absence.status === "non justifiée").length} non justifiée(s) · seuil ${threshold}`}
      />
      <Panel>
        {user.role === "PARENT" && !hasParentLink ? (
          <p className="text-sm text-muted-foreground">
            Le compte parent n’est pas encore associé à un élève.
          </p>
        ) : isLoading ? (
          <div className="space-y-3" aria-label="Chargement des absences">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex items-center justify-between gap-4 text-sm">
            <span className="text-destructive">
              {error instanceof Error ? error.message : "Impossible de charger les absences."}
            </span>
            <Button variant="outline" onClick={() => void refetch()}>
              Réessayer
            </Button>
          </div>
        ) : !list.length ? (
          <p className="text-sm text-muted-foreground">Aucune absence. Bravo !</p>
        ) : (
          <ul className="divide-y text-sm">
            {list.map((absence) => (
              <li
                key={absence.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <span>
                  <b>
                    {new Date(absence.date).toLocaleDateString("fr-FR", {
                      dateStyle: "long",
                    })}
                  </b>{" "}
                  · {subjects.find((subject) => subject.id === absence.subjectId)?.name} ·{" "}
                  {absence.kind}
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-medium ${TONE[absence.status]}`}
                  >
                    {absence.status}
                  </span>
                  {absence.status === "non justifiée" && canJustify && (
                    <Button size="sm" variant="outline" onClick={() => openJustify(absence.id)}>
                      Justifier
                    </Button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <Dialog open={!!target} onOpenChange={(open) => !open && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Envoyer un justificatif</DialogTitle>
          </DialogHeader>
          <Textarea
            placeholder="Motif de l'absence"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <Button onClick={() => void submit()} disabled={isSubmitting || reason.trim().length < 5}>
            {isSubmitting ? "Envoi…" : "Envoyer"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
