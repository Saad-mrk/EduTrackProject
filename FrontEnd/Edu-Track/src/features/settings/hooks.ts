import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsApi } from "@/features/settings/api";
import { settingsKeys, settingsQueryOptions } from "@/features/settings/queries";
import type { Settings } from "@/features/settings/types";
export const useSettings = () => useQuery(settingsQueryOptions());
export function useUpdateSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (settings: Settings) => settingsApi.update(settings),
    onSuccess: async (settings) => {
      client.setQueryData(settingsKeys.current(), settings);
      toast.success("Paramètres enregistrés.");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Impossible d’enregistrer les paramètres.",
      ),
  });
}
