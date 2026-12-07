import { queryOptions } from "@tanstack/react-query";
import { timetableApi } from "@/features/timetable/api";
export const timetableKeys = {
  all: ["timetable"] as const,
  sessions: () => [...timetableKeys.all, "sessions"] as const,
};
export const timetableQueryOptions = () =>
  queryOptions({
    queryKey: timetableKeys.sessions(),
    queryFn: ({ signal }) => timetableApi.list(signal),
    staleTime: 5 * 60_000,
  });
