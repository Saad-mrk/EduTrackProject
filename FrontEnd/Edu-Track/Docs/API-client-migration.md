# Frontend API client migration

The frontend now routes HTTP requests through `src/lib/api/client.ts`. Keep domain request and response types in `src/features/<domain>/types.ts`, runtime validation in `schemas.ts`, and endpoint calls in `api.ts`.

## Migrating an old service

1. Move its DTOs to the domain `types.ts`; use the backend controller DTO as the wire contract and map to existing screen models only where their shape differs.
2. Move fetch logic to `api.ts`, call `apiRequest<unknown>()`, and validate important responses with the domain Zod schema.
3. Add stable query-key factories and `queryOptions()` in `queries.ts`. Pass the React Query `signal` through to the API call.
4. Expose reads and writes from `hooks.ts`. Mutations should invalidate only the affected domain keys and use the shared Sonner toast for French error messages.
5. Migrate the consuming viewmodel/screen, then remove its compatibility service once there are no remaining imports.

## Verification

- `npm run test:unit` covers API transport, refresh/error normalization and request schemas.
- `npm run test:integration` covers query and mutation hooks with MSW.
- `npm run test:acceptance` covers the absences screen recovery/retry and justification flow.
- `npm test` runs all test levels together.

Example:

```ts
const grades = useGrades({ classId, subjectId, type });
const saveGrades = useSaveGrades();
await saveGrades.mutateAsync({ classId, subjectId, type, values });
```

`src/services/` is retained temporarily as a compatibility facade for unmigrated screens. New code should use the feature API and hooks.

## Authentication storage note

Access and refresh tokens are centralized in `src/lib/api/auth-token.ts`. `localStorage` is synchronously accessible to JavaScript, so an XSS vulnerability could expose those tokens. A future improvement is to move refresh-token handling to `Secure`, `HttpOnly`, `SameSite` cookies; that requires matching cookie/CSRF support in the API and is not a frontend-only change.

## Known backend contract gaps

- The current authenticated-user DTO does not include a parent's linked `childId`; parent views cannot reliably select the child until the API returns that relationship.
- Parent data scoping must be enforced by the API. Frontend route guards are only navigation ergonomics and are not a security boundary.
- User creation currently assigns an inaccessible random temporary password and has no password setup/reset route.
- `/settings` has no reset-all operation, and the API does not accept uploaded justification files.
