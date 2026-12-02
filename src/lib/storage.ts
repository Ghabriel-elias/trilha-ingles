import type { Profile } from "../types";
import { todayKey } from "./dates";

const KEY = "trilha-ingles:v1";

interface Store {
  active: string | null;
  profiles: Record<string, Profile>;
}

const empty = (): Store => ({ active: null, profiles: {} });

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  } catch {
    return empty();
  }
}

export function saveStore(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* storage unavailable: progress lives only in memory this session */
  }
}

export const newProfile = (name: string): Profile => ({
  name,
  start: todayKey(),
  done: {},
  watched: {},
  tasks: {},
});

export type { Store };
