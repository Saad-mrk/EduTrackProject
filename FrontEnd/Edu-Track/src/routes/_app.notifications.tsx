import { createFileRoute } from "@tanstack/react-router";
import { requireRoles } from "@/features/auth/guards";
import { PageHeader, Panel } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNotificationsViewModel } from "@/viewmodels/use-notifications-view-model";

export const Route = createFileRoute("/_app/notifications")({
  beforeLoad: requireRoles("ADMIN", "TEACHER", "STUDENT", "PARENT"),
  head: () => ({
    meta: [
      { title: "Notifications – EduTrack" },
      { name: "description", content: "Centre de notifications" },
      { property: "og:title", content: "Notifications – EduTrack" },
      { property: "og:description", content: "Vos notifications" },
    ],
  }),
  component: Notifs,
});

function Notifs() {
  const { notifications, toggle, markAllRead, isLoading, error, refetch } =
    useNotificationsViewModel();

  return (
    <>
      <PageHeader
        title="Notifications"
        action={
          <Button
            variant="outline"
            onClick={markAllRead}
            disabled={isLoading || !notifications.some((item) => !item.read)}
          >
            Tout marquer comme lu
          </Button>
        }
      />
      <Panel>
        {isLoading ? (
          <div className="space-y-3" aria-label="Chargement des notifications">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex items-center justify-between gap-4 text-sm">
            <span className="text-destructive">
              {error instanceof Error ? error.message : "Impossible de charger les notifications."}
            </span>
            <Button variant="outline" onClick={() => void refetch()}>
              Réessayer
            </Button>
          </div>
        ) : notifications.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune notification.</p>
        ) : (
          <ul className="divide-y">
            {notifications.map((notification) => (
              <li key={notification.id}>
                <button
                  className="flex w-full items-center gap-3 py-3 text-left text-sm"
                  onClick={() => toggle(notification.id)}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${notification.read ? "bg-muted" : "bg-primary"}`}
                  />
                  <span
                    className={`flex-1 ${notification.read ? "text-muted-foreground" : "font-medium"}`}
                  >
                    {notification.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(notification.date).toLocaleDateString("fr-FR")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
