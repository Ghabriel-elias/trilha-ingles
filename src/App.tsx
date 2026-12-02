import { useEffect, useMemo, useState } from "react";
import { NameModal } from "./components/NameModal";
import { TodayView } from "./components/TodayView";
import { TrailView } from "./components/TrailView";
import { PlanView } from "./components/PlanView";
import { MaterialsView } from "./components/MaterialsView";
import { lessonById, listening, trail } from "./lib/courses";
import { daysBetween, todayKey } from "./lib/dates";
import { buildPlan, PLAN_DAYS } from "./lib/plan";
import { loadStore, newProfile, saveStore, type Store } from "./lib/storage";
import type { Profile, TrailLesson } from "./types";

type Tab = "hoje" | "trilha" | "plano" | "materiais";
const TABS: { id: Tab; label: string }[] = [
  { id: "hoje", label: "Hoje" },
  { id: "trilha", label: "Trilha" },
  { id: "plano", label: "Plano de 6 meses" },
  { id: "materiais", label: "Materiais" },
];

const LISTENING_OPENS_AT = 12 * 7;

export interface Progress {
  profile: Profile;
  todayIndex: number;
  isDone: (id: string) => boolean;
  isUnlocked: (l: TrailLesson) => boolean;
  watched: (id: string) => number;
}

export default function App() {
  const [store, setStore] = useState<Store>(loadStore);
  const [switching, setSwitching] = useState(false);
  const [tab, setTab] = useState<Tab>("hoje");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => saveStore(store), [store]);

  const profile = store.active ? store.profiles[store.active] : null;
  const plan = useMemo(() => (profile ? buildPlan(profile.start) : []), [profile?.start]);
  const todayIndex = profile ? Math.min(PLAN_DAYS - 1, Math.max(0, daysBetween(profile.start, todayKey()))) : 0;

  const update = (fn: (p: Profile) => Profile) =>
    setStore((s) => (s.active ? { ...s, profiles: { ...s.profiles, [s.active]: fn(s.profiles[s.active]) } } : s));

  if (!profile) {
    const names = Object.keys(store.profiles);
    return (
      <NameModal
        existing={names}
        onPick={(n) => setStore((s) => ({ ...s, active: n }))}
        onCreate={(n) => setStore((s) => ({ active: n, profiles: { ...s.profiles, [n]: newProfile(n) } }))}
      />
    );
  }

  const isDone = (id: string) => Boolean(profile.done[id]);
  const isUnlocked = (l: TrailLesson) => {
    const list = l.track === "trail" ? trail : listening;
    if (l.track === "listening" && daysBetween(profile.start, todayKey()) < LISTENING_OPENS_AT) return false;
    return l.index === 0 || isDone(list[l.index - 1].id);
  };
  const progress: Progress = {
    profile,
    todayIndex,
    isDone,
    isUnlocked,
    watched: (id) => profile.watched[id] ?? 0,
  };

  const current = trail.find((l) => !isDone(l.id)) ?? trail[trail.length - 1];
  const selected = (selectedId && lessonById.get(selectedId)) || current;

  const complete = (id: string) => {
    update((p) => ({ ...p, done: { ...p.done, [id]: Date.now() } }));
    const l = lessonById.get(id);
    if (!l) return;
    const list = l.track === "trail" ? trail : listening;
    const next = list[l.index + 1];
    setSelectedId(next && l.track === "trail" ? next.id : null);
  };
  const setWatched = (id: string, pct: number) => {
    if (pct <= (profile.watched[id] ?? 0) + 0.01) return;
    update((p) => ({ ...p, watched: { ...p.watched, [id]: pct } }));
  };
  const toggleTask = (date: string, taskId: string) =>
    update((p) => {
      const list = p.tasks[date] ?? [];
      const next = list.includes(taskId) ? list.filter((t) => t !== taskId) : [...list, taskId];
      return { ...p, tasks: { ...p.tasks, [date]: next } };
    });

  const doneCount = trail.filter((l) => isDone(l.id)).length;
  const pct = Math.round((doneCount / trail.length) * 100);
  const day = plan[todayIndex];

  const open = (id: string) => {
    setSelectedId(id);
    setTab("hoje");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="wrap topbar-inner">
          <div className="brand">
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <rect width="64" height="64" rx="16" />
              <path d="M14 44 L28 28 L38 36 L50 20" />
            </svg>
            <span>Trilha de Inglês</span>
          </div>
          <div className="who">
            <span className="hello">
              Oi, <b>{profile.name}</b>
            </span>
            <button className="btn ghost small" onClick={() => setSwitching(true)}>
              Trocar
            </button>
          </div>
        </div>
        <div className="wrap stats">
          <div className="stat-main">
            <div className="bar" aria-label={`${pct}% da trilha concluída`}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <p>
              <b className="mono">{doneCount}</b> de <span className="mono">{trail.length}</span> aulas ·{" "}
              <b className="mono">{pct}%</b>
            </p>
          </div>
          <p className="stat-day">
            Dia <b className="mono">{todayIndex + 1}</b>/<span className="mono">{PLAN_DAYS}</span> · Semana{" "}
            <b className="mono">{day.week}</b> · Mês <b className="mono">{day.month}</b>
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
            onComplete={complete}
            onWatched={setWatched}
            onOpen={open}
            onToggleTask={toggleTask}
          />
        )}
        {tab === "trilha" && <TrailView progress={progress} selectedId={selected.id} onOpen={open} />}
        {tab === "plano" && <PlanView progress={progress} plan={plan} onOpen={open} onToggleTask={toggleTask} />}
        {tab === "materiais" && <MaterialsView />}
      </main>

      <footer className="wrap footer">
        Aulas gratuitas de ABC Fluent, Professor Kenny, Inglês Unlocked e BBC Learning English no YouTube. Progresso salvo
        neste navegador.
      </footer>

      {switching && (
        <NameModal
          existing={Object.keys(store.profiles)}
          onPick={(n) => {
            setStore((s) => ({ ...s, active: n }));
            setSelectedId(null);
            setSwitching(false);
          }}
          onCreate={(n) => {
            setStore((s) => ({ active: n, profiles: { ...s.profiles, [n]: newProfile(n) } }));
            setSelectedId(null);
            setSwitching(false);
          }}
          onClose={() => setSwitching(false)}
        />
      )}
    </div>
  );
}
