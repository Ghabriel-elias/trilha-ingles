import { useState } from "react";
import type { Progress } from "../App";
import { courses, formatMinutes, lessonById } from "../lib/courses";
import { LessonRow, LockIcon } from "./TodayView";

interface Props {
  progress: Progress;
  selectedId: string;
  onOpen: (id: string) => void;
}

export function TrailView({ progress, selectedId, onOpen }: Props) {
  const firstOpen = courses.find((c) => c.lessons.some((l) => !progress.isDone(l.id)))?.key ?? courses[0].key;
  const [openKey, setOpenKey] = useState<string>(firstOpen);

  return (
    <div className="trail">
      <p className="intro">
        Cada aula libera a próxima quando você assiste até o fim. A escuta diária da BBC abre no início do mês 4.
      </p>
      {courses.map((c, i) => {
        const lessons = c.lessons.map((l) => lessonById.get(l.id)!);
        const done = lessons.filter((l) => progress.isDone(l.id)).length;
        const pct = Math.round((done / lessons.length) * 100);
        const reachable = lessons.some((l) => progress.isUnlocked(l) || progress.isDone(l.id));
        const total = lessons.reduce((a, l) => a + l.seconds, 0);
        const isOpen = openKey === c.key;
        return (
          <section key={c.key} className={`module ${reachable ? "" : "is-locked"}`}>
            <button
              className="module-head"
              aria-expanded={isOpen}
              onClick={() => setOpenKey(isOpen ? "" : c.key)}
            >
              <span className={`step lv-${c.color}`}>{c.key === "bbc" ? "∞" : i + 1}</span>
              <span className="module-info">
                <span className={`level-tag lv-${c.color}`}>
                  {c.level} · {c.teacher}
                </span>
                <span className="module-name">{c.name}</span>
                <span className="muted small">
                  {lessons.length} aulas · {formatMinutes(total)} · {c.blurb}
                </span>
              </span>
              <span className="module-progress">
                {reachable ? <b className="mono">{pct}%</b> : <LockIcon />}
                <span className="bar thin">
                  <span style={{ width: `${pct}%` }} />
                </span>
              </span>
            </button>
            {isOpen && (
              <ul className="lesson-list">
                {lessons.map((l) => (
                  <LessonRow key={l.id} lesson={l} progress={progress} active={l.id === selectedId} onOpen={onOpen} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
