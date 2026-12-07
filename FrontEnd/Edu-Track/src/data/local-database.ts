import { buildSeed, type DB } from "@/data/seed";

const DB_KEY = "edutrack-db-v1";

let db: DB = buildSeed();
let loaded = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) db = JSON.parse(raw) as DB;
  } catch {
    db = buildSeed();
  }
}

export function getDb(): DB {
  load();
  return db;
}

export function subscribe(listener: () => void): () => void {
  load();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function updateDb(updater: (current: DB) => DB): DB {
  load();
  db = updater(db);
  if (typeof window !== "undefined") localStorage.setItem(DB_KEY, JSON.stringify(db));
  notify();
  return db;
}

export function resetDb() {
  updateDb(() => buildSeed());
}

export const uid = () => Math.random().toString(36).slice(2, 9);
