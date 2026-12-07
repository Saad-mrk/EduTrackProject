export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;
  readonly code?: string;

  constructor(options: {
    status: number;
    message: string;
    fieldErrors?: FieldErrors;
    code?: string;
  }) {
    super(options.message);
    this.name = "ApiError";
    this.status = options.status;
    this.fieldErrors = options.fieldErrors ?? {};
    this.code = options.code;
  }
}

type ErrorPayload = {
  message?: unknown;
  title?: unknown;
  detail?: unknown;
  code?: unknown;
  errors?: unknown;
};

export function normalizeApiError(status: number, payload: unknown): ApiError {
  const data =
    typeof payload === "object" && payload !== null ? (payload as ErrorPayload) : undefined;
  const fieldErrors: FieldErrors = {};
  if (typeof data?.errors === "object" && data.errors !== null) {
    for (const [field, value] of Object.entries(data.errors)) {
      fieldErrors[field] = Array.isArray(value) ? value.map(String) : [String(value)];
    }
  }

  const messageValue = data?.message ?? data?.detail ?? data?.title;
  const messages = Object.values(fieldErrors).flat();
  const message = localizeServerMessage(messageValue, status, messages.length > 0);

  return new ApiError({
    status,
    message,
    fieldErrors,
    code: typeof data?.code === "string" ? data.code : undefined,
  });
}

function localizeServerMessage(value: unknown, status: number, hasFieldErrors: boolean): string {
  if (typeof value === "string") {
    const known: Record<string, string> = {
      "invalid credentials.": "Identifiants incorrects.",
      "invalid refresh token.": "Votre session a expiré. Veuillez vous reconnecter.",
      "user inactive.": "Ce compte est désactivé.",
      "email already exists.": "Cette adresse e-mail est déjà utilisée.",
      "invalid ids.": "Les identifiants fournis sont invalides.",
      "invalid date.": "La date fournie est invalide.",
      "invalid teacherid.": "L’enseignant sélectionné est invalide.",
      "type must be ds, tp, or examen.": "Le type d’évaluation sélectionné est invalide.",
    };
    const localized = known[value.trim().toLowerCase()];
    if (localized) return localized;
    if (/[àâçéèêëîïôûùüÿœ]/i.test(value)) return value;
  }
  if (hasFieldErrors) return "Certaines informations sont invalides.";
  return messageForStatus(status);
}

export function messageForStatus(status: number): string {
  if (status === 0) return "Le serveur est injoignable. Vérifiez votre connexion.";
  if (status === 400 || status === 422) return "Certaines informations sont invalides.";
  if (status === 401) return "Votre session a expiré. Veuillez vous reconnecter.";
  if (status === 403) return "Vous n’avez pas l’autorisation d’effectuer cette action.";
  if (status === 404) return "La ressource demandée est introuvable.";
  if (status === 409) return "Cette opération entre en conflit avec les données existantes.";
  if (status >= 500) return "Une erreur serveur est survenue. Réessayez plus tard.";
  return "Une erreur inattendue est survenue.";
}
