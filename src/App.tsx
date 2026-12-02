import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LoginModal } from "./components/NameModal";
import { TodayView } from "./components/TodayView";
import { TrailView } from "./components/TrailView";
import { PlanView } from "./components/PlanView";
import { MaterialsView } from "./components/MaterialsView";
import { courseByKey, lessonById, listening, trail } from "./lib/courses";
import { daysBetween, todayKey } from "./lib/dates";
import { buildPlan, PLAN_DAYS } from "./lib/plan";
import {
  loadCached,
  loadLegacy,
  loadSession,
  loadTheme,
  newProfile,
  saveCached,
  saveSession,
  saveTheme,
  type Session,
  type Theme,
} from "./lib/storage";
import { mergeProfiles, normalizeName, passwordHash, pullAccount, pushAccount, syncEnabled } from "./lib/sync";
import type { Profile, TrailLesson } from "./types";

type Tab = "hoje" | "trilha" | "plano" | "materiais";
const TABS: { id: Tab; label: string }[] = [
  { id: "hoje", label: "Hoje" },
  { id: "trilha", label: "Trilha" },
  { id: "plano", label: "Plano de 6 meses" },
  { id: "materiais", label: "Materiais" },
];

const LISTENING_OPENS_AT = 12 * 7;
type SyncState = "local" | "saved" | "saving" | "offline";

export interface Progress {
  profile: Profile;
  todayIndex: number;
  isDone: (id: string) => boolean;
  isUnlocked: (l: TrailLesson) => boolean;
}

const systemDark = () => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession);
  const [profile, setProfile] = useState<Profile | null>(() => {
    const s = loadSession();
    return s ? (loadCached(s.name)?.profile ?? null) : null;
  });
  const [theme, setTheme] = useState<Theme>(() => loadTheme() ?? (systemDark() ? "dark" : "light"));
  const [tab, setTab] = useState<Tab>("hoje");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [autoplay, setAutoplay] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [sync, setSync] = useState<SyncState>(syncEnabled ? "saved" : "local");
  const dirty = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#070b12" : "#f4f7fb");
  }, [theme]);

  // Save locally on every change and push to the cloud a moment later.
  useEffect(() => {
    if (!profile || !session) return;
    saveCached(profile, session.passHash);
    if (!syncEnabled || !dirty.current) return;
    setSync("saving");
    const t = window.setTimeout(async () => {
      try {
        const remote = await pullAccount(session.name);
        const merged = remote && remote.passHash === session.passHash ? mergeProfiles(profile, remote.data) : profile;
        await pushAccount(merged, session.passHash);
        dirty.current = false;
        setSync("saved");
        if (merged !== profile) setProfile(merged);
      } catch {
        setSync("offline");
      }
    }, 1200);
    return () => window.clearTimeout(t);
  }, [profile, session]);

  // Bring in progress made on another device when this tab comes back into view.
  const refresh = useCallback(async () => {
    if (!syncEnabled || !session) return;
    try {
      const remote = await pullAccount(session.name);
      if (remote && remote.passHash === session.passHash) {
        setProfile((p) => (p ? mergeProfiles(p, remote.data) : remote.data));
        if (!dirty.current) setSync("saved");
      }
    } catch {
      setSync("offline");
    }
  }, [session]);

  useEffect(() => {
    refresh();
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  const plan = useMemo(() => (profile ? buildPlan(profile.start) : []), [profile?.start]);
  const todayIndex = profile ? Math.min(PLAN_DAYS - 1, Math.max(0, daysBetween(profile.start, todayKey()))) : 0;

  const update = (fn: (p: Profile) => Profile) => {
    dirty.current = true;
    setProfile((p) => (p ? fn(p) : p));
  };

  const toggleTheme = () =>
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      saveTheme(next);
      return next;
    });

  const login = async (rawName: string, password: string) => {
    const name = normalizeName(rawName);
    setLoginBusy(true);
    setLoginError(null);
    try {
      const passHash = await passwordHash(name, password);
      const cached = loadCached(name);
      const local = (cached?.passHash === passHash ? cached.profile : null) ?? loadLegacy(name);
      let next: Profile;
      let needsPush = false;
      if (syncEnabled) {
        let remote = null;
        try {
          remote = await pullAccount(name);
        } catch {
          if (!local) throw new Error("Sem conexão com o servidor. Tente de novo em instantes.");
          setSync("offline");
        }
        if (remote && remote.passHash !== passHash) {
          throw new Error("Senha errada para esse nome. Se for outra pessoa, use um nome diferente.");
        }
        next = remote ? (local ? mergeProfiles(local, remote.data) : remote.data) : (local ?? newProfile(name));
        needsPush = !remote || Boolean(local);
      } else {
        if (cached && cached.passHash !== passHash) throw new Error("Senha errada para esse nome neste navegador.");
        next = local ?? newProfile(name);
      }
      const s = { name, passHash };
      saveSession(s);
      saveCached(next, passHash);
      dirty.current = needsPush;
      setSession(s);
      setProfile(next);
      setSelectedId(null);
      setAutoplay(false);
      setTab("hoje");
    } catch (e) {
      setLoginError(e instanceof Error ? e.message : "Não foi possível entrar.");
    } finally {
      setLoginBusy(false);
    }
  };

  const logout = () => {
    saveSession(null);
    setSession(null);
    setProfile(null);
  };

  if (!session || !profile) {
    return <LoginModal busy={loginBusy} error={loginError} cloud={syncEnabled} onSubmit={login} />;
  }

  const isDone = (id: string) => Boolean(profile.done[id]);
  const isUnlocked = (l: TrailLesson) => {
    const list = l.track === "trail" ? trail : listening;
    if (l.track === "listening" && daysBetween(profile.start, todayKey()) < LISTENING_OPENS_AT) return false;
    return l.index === 0 || isDone(list[l.index - 1].id);
  };
  const progress: Progress = { profile, todayIndex, isDone, isUnlocked };

  const current = trail.find((l) => !isDone(l.id)) ?? trail[trail.length - 1];
  const selected = (selectedId && lessonById.get(selectedId)) || current;

  const complete = (id: string) => {
    update((p) => ({ ...p, done: { ...p.done, [id]: Date.now() } }));
    const l = lessonById.get(id);
    if (!l) return;
    const list = l.track === "trail" ? trail : listening;
    const next = list[l.index + 1];
    if (next) {
      setAutoplay(true);
      setSelectedId(next.id);
    }
  };

  const completeModule = (courseKey: string) => {
    const course = courseByKey.get(courseKey);
    if (!course) return;
    const now = Date.now();
    update((p) => {
      const done = { ...p.done };
      for (const l of course.lessons) done[l.id] = done[l.id] ?? now;
      return { ...p, done };
    });
    setAutoplay(false);
    setSelectedId(null);
  };

  const saveNote = (lessonId: string, text: string) =>
    update((p) => ({ ...p, notes: { ...(p.notes ?? {}), [lessonId]: { text, updatedAt: Date.now() } } }));

  const doneCount = trail.filter((l) => isDone(l.id)).length;
  const pct = Math.round((doneCount / trail.length) * 100);
  const day = plan[todayIndex];

  const open = (id: string) => {
    setAutoplay(false);
    setSelectedId(id);
    setTab("hoje");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const syncLabel: Record<SyncState, string> = {
    local: "salvo neste aparelho",
    saved: "salvo na nuvem",
    saving: "salvando…",
    offline: "sem conexão · salvo neste aparelho",
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="wrap topbar-inner">
          <div className="brand">
            <span className="logo" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M4 17l5-6 4 3 7-8" />
              </svg>
            </span>
            <span>
              Trilha<span className="brand-dim">.en</span>
            </span>
          </div>
          <div className="who">
            <span className="hello">
              Oi, <b>{profile.name}</b>
            </span>
            <button className="icon-btn" onClick={toggleTheme} aria-label={theme === "dark" ? "Usar tema claro" : "Usar tema escuro"}>
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>
            <button className="btn ghost small" onClick={logout}>
              Sair
            </button>
          </div>
        </div>
        <div className="wrap stats">
          <div className="stat-main">
            <div className="bar glow" aria-label={`${pct}% da trilha concluída`}>
              <span style={{ width: `${Math.max(pct, 1)}%` }} />
            </div>
            <p className="mono">
              <b>{doneCount}</b>/{trail.length} aulas · <b>{pct}%</b>
            </p>
          </div>
          <p className="stat-day mono">
            dia <b>{todayIndex + 1}</b>/{PLAN_DAYS} · semana <b>{day.week}</b> · mês <b>{day.month}</b>
            <span className={`sync sync-${sync}`}> · {syncLabel[sync]}</span>
          </p>
        </div>
        <nav className="wrap tabs" aria-label="Seções">
          {TABS.map((t) => (
            <button key={t.id} className={`tab ${tab === t.id ? "on" : ""}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="wrap main">
        {tab === "hoje" && (
          <TodayView
            progress={progress}
            plan={plan}
            selected={selected}
            current={current}
            autoplay={autoplay}
            onComplete={complete}
            onOpen={open}
            note={profile.notes?.[selected.id]}
            onSaveNote={saveNote}
          />
        )}
        {tab === "trilha" && (
          <TrailView progress={progress} selectedId={selected.id} onOpen={open} onCompleteModule={completeModule} />
        )}
        {tab === "plano" && <PlanView progress={progress} plan={plan} onOpen={open} />}
        {tab === "materiais" && <MaterialsView />}
      </main>

      <footer className="wrap footer mono">aulas gratuitas · ABC Fluent · Inglês Unlocked · BBC Learning English</footer>
    </div>
  );
}

const SunIcon = () => (
  <svg viewBox="0 0 24 24" className="icon">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const MoonIcon = () => (
  <svg viewBox="0 0 24 24" className="icon">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
);
