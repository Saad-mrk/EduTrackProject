import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/403")({
  component: ForbiddenPage,
});

function ForbiddenPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <section className="max-w-md text-center">
        <h1 className="text-5xl font-bold">403</h1>
        <p className="mt-3 text-muted-foreground">Vous n’avez pas accès à cette page.</p>
        <Link className="mt-6 inline-block text-primary underline" to="/dashboard">
          Retour au tableau de bord
        </Link>
      </section>
    </main>
  );
}
