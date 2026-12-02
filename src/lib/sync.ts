import type { Profile } from "../types";

// Cloud sync through one Supabase table. Deliberately simple: name + password only identify the
// person across devices (the password is hashed, but this is not real security).
// Configure with VITE_SYNC_URL and VITE_SYNC_KEY at build time; without them the app is local-only.
const URL_BASE = import.meta.env.VITE_SYNC_URL as string | undefined;
const KEY = import.meta.env.VITE_SYNC_KEY as string | undefined;

export const syncEnabled = Boolean(URL_BASE && KEY);

async function sha256(text: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ");
export const accountId = async (name: string) => (await sha256(`trilha:${normalizeName(name).toLowerCase()}`)).slice(0, 32);
export const passwordHash = (name: string, password: string) =>
  sha256(`trilha:${normalizeName(name).toLowerCase()}:${password}`);

const headers = () => ({ apikey: KEY!, "content-type": "application/json" });

export interface RemoteAccount {
  passHash: string;
  data: Profile;
}

export async function pullAccount(name: string): Promise<RemoteAccount | null> {
  if (!syncEnabled) return null;
  const id = await accountId(name);
  const res = await fetch(`${URL_BASE}/rest/v1/progress?id=eq.${id}&select=pass_hash,data`, { headers: headers() });
  if (!res.ok) throw new Error(`sync pull ${res.status}`);
  const rows = (await res.json()) as { pass_hash: string; data: Profile }[];
  return rows[0] ? { passHash: rows[0].pass_hash, data: rows[0].data } : null;
}

export async function pushAccount(profile: Profile, passHash: string): Promise<void> {
  if (!syncEnabled) return;
  const id = await accountId(profile.name);
  const res = await fetch(`${URL_BASE}/rest/v1/progress`, {
    method: "POST",
    headers: { ...headers(), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ id, name: profile.name, pass_hash: passHash, data: profile, updated_at: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`sync push ${res.status}`);
}

/** Combines two copies of the same person's progress without losing anything. */
export function mergeProfiles(a: Profile, b: Profile): Profile {
  const done = { ...b.done };
  for (const [id, t] of Object.entries(a.done ?? {})) done[id] = done[id] ? Math.min(done[id], t) : t;
  const notes = { ...(b.notes ?? {}) };
  for (const [id, n] of Object.entries(a.notes ?? {})) {
    if (!notes[id] || n.updatedAt > notes[id].updatedAt) notes[id] = n;
  }
  return { name: a.name || b.name, start: a.start < b.start ? a.start : b.start, done, notes };
}
