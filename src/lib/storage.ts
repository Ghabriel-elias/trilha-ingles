import type { Profile } from "../types";
import { todayKey } from "./dates";

const SESSION_KEY = "trilha-ingles:session";
const CACHE_KEY = "trilha-ingles:cache";
const LEGACY_KEY = "trilha-ingles:v1";
const THEME_KEY = "trilha-ingles:theme";

export interface Session {
  name: string;
  passHash: string;
}

const read = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: data lives in memory and in the cloud */
  }
};

export const loadSession = () => read<Session>(SESSION_KEY);
export const saveSession = (s: Session | null) => write(SESSION_KEY, s);

type Cache = Record<string, { passHash: string; profile: Profile }>;
const cacheKey = (name: string) => name.trim().toLowerCase();

export function loadCached(name: string): { passHash: string; profile: Profile } | null {
  return read<Cache>(CACHE_KEY)?.[cacheKey(name)] ?? null;
}
export function saveCached(profile: Profile, passHash: string) {
  const cache = read<Cache>(CACHE_KEY) ?? {};
  cache[cacheKey(profile.name)] = { passHash, profile };
  write(CACHE_KEY, cache);
}

/** Progress saved by the first version of the site (name only, this browser only). */
export function loadLegacy(name: string): Profile | null {
  const legacy = read<{ profiles?: Record<string, Profile> }>(LEGACY_KEY);
  const found = Object.values(legacy?.profiles ?? {}).find((p) => p.name.trim().toLowerCase() === cacheKey(name));
  return found ? { name: found.name, start: found.start, done: found.done ?? {}, notes: found.notes ?? {} } : null;
}

export const newProfile = (name: string): Profile => ({ name, start: todayKey(), done: {}, notes: {} });

export type Theme = "light" | "dark";
export function loadTheme(): Theme | null {
  const t = (() => {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  })();
  return t === "light" || t === "dark" ? t : null;
}
export function saveTheme(t: Theme) {
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* ignore */
  }
}
