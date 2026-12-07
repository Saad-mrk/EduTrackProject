import { useSyncExternalStore } from "react";
import { getDb, subscribe } from "@/data/local-database";
import { buildSeed } from "@/data/seed";

const serverDb = buildSeed();

export function useLocalDatabase() {
  const db = useSyncExternalStore(subscribe, getDb, () => serverDb);
  return { db };
}
