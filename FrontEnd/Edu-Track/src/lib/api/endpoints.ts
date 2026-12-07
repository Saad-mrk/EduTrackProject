export const endpoints = {
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    session: "/auth/session",
    refresh: "/auth/refresh",
  },
  users: {
    list: "/users",
    create: "/users",
    byId: (id: string) => `/users/${encodeURIComponent(id)}`,
  },
  classes: { list: "/classes" },
  subjects: {
    list: "/subjects",
    create: "/subjects",
    byId: (id: string) => `/subjects/${encodeURIComponent(id)}`,
  },
  grades: { list: "/grades", bulk: "/grades/bulk" },
  absences: {
    list: "/absences",
    record: "/absences",
    decision: (id: string) => `/absences/${encodeURIComponent(id)}/decision`,
    justification: (id: string) => `/absences/${encodeURIComponent(id)}/justification`,
  },
  notifications: {
    list: "/notifications",
    byId: (id: string) => `/notifications/${encodeURIComponent(id)}`,
    readAll: "/notifications/read-all",
  },
  timetable: {
    sessions: "/timetable/sessions",
    sessionById: (id: string) => `/timetable/sessions/${encodeURIComponent(id)}`,
  },
  settings: "/settings",
  analytics: { absences: "/analytics/absences" },
} as const;
