import { useState } from "react";
import type { Progress } from "../App";
import { courses, formatMinutes, lessonById } from "../lib/courses";
import type { Course } from "../types";
import { CheckIcon, LessonRow, LockIcon } from "./TodayView";

interface Props {
  progress: Progress;
  selectedId: string;
  onOpen: (id: string) => void;
  onCompleteModule: (courseKey: string) => void;
}

export function TrailView({ progress, selectedId, onOpen, onCompleteModule }: Props) {
  const firstOpen = courses.find((c) => c.lessons.some((l) => !progress.isDone(l.id)))?.key ?? courses[0].key;
  const [openKey, setOpenKey] = useState<string>(firstOpen);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);

  return (
    <div className="trail">
      <p className="intro">
        Cada aula libera a próxima quando você assiste até o fim. Se já domina um módulo, conclua ele inteiro de uma vez. A
        escuta diária da BBC abre no início do mês 4.
      </p>
      {courses.map((c, i) => {
        const lessons = c.lessons.map((l) => lessonById.get(l.id)!);
        const done = lessons.filter((l) => progress.isDone(l.id)).length;
        const left = lessons.length - done;
        const pct = Math.round((done / lessons.length) * 100);
        const reachable = lessons.some((l) => progress.isUnlocked(l) || progress.isDone(l.id));
        const total = lessons.reduce((a, l) => a + l.seconds, 0);
        const isOpen = openKey === c.key;
        return (
          <section key={c.key} className={`module ${reachable ? "" : "is-locked"}`}>
            <button className="module-head" aria-expanded={isOpen} onClick={() => setOpenKey(isOpen ? "" : c.key)}>
              <span className={`step lv-${c.color}`}>{left === 0 ? <CheckIcon /> : c.key === "bbc" ? "∞" : i + 1}</span>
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
              <>
                {reachable && left > 0 && (
                  <ModuleAction
                    course={c}
                    left={left}
                    confirming={confirmKey === c.key}
                    onAsk={() => setConfirmKey(c.key)}
                    onCancel={() => setConfirmKey(null)}
                    onConfirm={() => {
                      setConfirmKey(null);
                      onCompleteModule(c.key);
                    }}
                  />
                )}
                <ul className="lesson-list">
                  {lessons.map((l) => (
                    <LessonRow key={l.id} lesson={l} progress={progress} active={l.id === selectedId} onOpen={onOpen} />
                  ))}
                </ul>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}

function ModuleAction({
  course,
  left,
  confirming,
  onAsk,
  onCancel,
  onConfirm,
}: {
  course: Course;
  left: number;
  confirming: boolean;
  onAsk: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="module-action">
      {confirming ? (
        <>
          <span>
            Marcar as <b className="mono">{left}</b> {left === 1 ? "aula restante" : "aulas restantes"} de{" "}
            <b>{course.name}</b> como concluídas?
          </span>
          <div className="module-action-buttons">
            <button className="btn small ghost" onClick={onCancel}>
              Cancelar
            </button>
            <button className="btn small primary" onClick={onConfirm}>
              Sim, concluir módulo
            </button>
          </div>
        </>
      ) : (
        <>
          <span className="muted small">Já domina esse conteúdo? Pule o módulo inteiro.</span>
          <button className="btn small ghost" onClick={onAsk}>
            <CheckIcon /> Concluir módulo
          </button>
        </>
      )}
    </div>
  );
}
