import { useState } from "react";
import type { Progress } from "../App";
import { courseByKey, formatMinutes, lessonById, trail } from "../lib/courses";
import { formatLong } from "../lib/dates";
import type { PlanDay, TrailLesson } from "../types";
import { Player } from "./Player";
import { TaskList } from "./TaskList";

const UNLOCK_AT = 0.9;

interface Props {
  progress: Progress;
  plan: PlanDay[];
  selected: TrailLesson;
  current: TrailLesson;
  onComplete: (id: string) => void;
  onWatched: (id: string, pct: number) => void;
  onOpen: (id: string) => void;
  onToggleTask: (date: string, taskId: string) => void;
}

export function TodayView({ progress, plan, selected, current, onComplete, onWatched, onOpen, onToggleTask }: Props) {
  const { isDone, isUnlocked, watched, todayIndex } = progress;
  const [confirmSkip, setConfirmSkip] = useState(false);
  const day = plan[todayIndex];
  const course = courseByKey.get(selected.courseKey)!;
  const unlocked = isUnlocked(selected);
  const done = isDone(selected.id);
  const seen = watched(selected.id);
  const canFinish = seen >= UNLOCK_AT;

  const plannedBeforeToday = plan.slice(0, todayIndex).flatMap((d) => d.lessons);
  const plannedUntilToday = [...plannedBeforeToday, ...day.lessons];
  const behind = plannedBeforeToday.filter((id) => !isDone(id)).length;
  const leftToday = day.lessons.filter((id) => !isDone(id)).length;
  const doneCount = trail.filter((l) => isDone(l.id)).length;
  const ahead = doneCount - plannedUntilToday.length;

  const todayLessons = [...day.lessons, ...day.listening].map((id) => lessonById.get(id)!);

  return (
    <div className="today">
      <section className="stage">
        {unlocked ? (
          <Player
            key={progress.profile.name}
            videoId={selected.id}
            onProgress={(p) => onWatched(selected.id, p)}
            onEnded={() => !done && onComplete(selected.id)}
          />
        ) : (
          <div className="player locked-player">
            <LockIcon />
            <p>Conclua a aula anterior para liberar esta.</p>
            <button className="btn primary" onClick={() => onOpen(current.id)}>
              Ir para a aula atual
            </button>
          </div>
        )}

        <div className="lesson-head">
          <p className={`level-tag lv-${course.color}`}>
            {course.level} · {course.teacher}
          </p>
          <h1>{selected.title}</h1>
          <p className="muted">
            {course.name} · aula {selected.index - trailStart(selected) + 1} de {course.lessons.length} ·{" "}
            {formatMinutes(selected.seconds)}
          </p>
        </div>

        {unlocked && (
          <div className="lesson-actions">
            {done ? (
              <p className="done-note">
                <CheckIcon /> Aula concluída
              </p>
            ) : (
              <>
                <div className="watch">
                  <div className="bar thin">
                    <span style={{ width: `${Math.round(seen * 100)}%` }} />
                  </div>
                  <p className="muted small">
                    {canFinish
                      ? "Pronto. Conclua para liberar a próxima."
                      : `Assista até o fim para liberar a próxima (${Math.round(seen * 100)}% visto).`}
                  </p>
                </div>
                <button className="btn primary" disabled={!canFinish} onClick={() => onComplete(selected.id)}>
                  Concluir aula
                </button>
              </>
            )}
            {!done &&
              (confirmSkip ? (
                <div className="confirm">
                  <span>Marcar como concluída sem assistir?</span>
                  <button
                    className="btn small primary"
                    onClick={() => {
                      setConfirmSkip(false);
                      onComplete(selected.id);
                    }}
                  >
                    Sim, já sei
                  </button>
                  <button className="btn small ghost" onClick={() => setConfirmSkip(false)}>
                    Voltar
                  </button>
                </div>
              ) : (
                <button className="link" onClick={() => setConfirmSkip(true)}>
                  Já sei este conteúdo
                </button>
              ))}
          </div>
        )}
      </section>

      <aside className="side">
        <div className="card today-card">
          <p className="eyebrow">Hoje</p>
          <h2 className="cap">{formatLong(day.date)}</h2>
          <p className={`pace ${behind > 0 ? "late" : ""}`}>
            {behind > 0
              ? `Você está ${behind} ${behind === 1 ? "aula" : "aulas"} atrás do plano. Recupere aos poucos.`
              : ahead > 0
                ? `Em dia e ${ahead} ${ahead === 1 ? "aula" : "aulas"} à frente. Mandou bem!`
                : leftToday > 0
                  ? `Em dia. Faltam ${leftToday} ${leftToday === 1 ? "aula" : "aulas"} hoje.`
                  : "Aulas de hoje concluídas. Você está em dia!"}
          </p>

          {day.isReview ? (
            <p className="muted">Domingo é dia de revisão. Sem aula nova hoje.</p>
          ) : (
            <ul className="lesson-list compact">
              {todayLessons.map((l) => (
                <LessonRow key={l.id} lesson={l} progress={progress} active={l.id === selected.id} onOpen={onOpen} />
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <p className="eyebrow">Tarefas do dia</p>
          <TaskList day={day} progress={progress} onToggle={onToggleTask} />
        </div>
      </aside>
    </div>
  );
}

const trailStart = (l: TrailLesson) => {
  const c = courseByKey.get(l.courseKey)!;
  const first = lessonById.get(c.lessons[0].id)!;
  return first.index;
};

export function LessonRow({
  lesson,
  progress,
  active,
  onOpen,
}: {
  lesson: TrailLesson;
  progress: Progress;
  active?: boolean;
  onOpen: (id: string) => void;
}) {
  const done = progress.isDone(lesson.id);
  const unlocked = progress.isUnlocked(lesson);
  const course = courseByKey.get(lesson.courseKey)!;
  return (
    <li>
      <button
        className={`lesson-row ${done ? "is-done" : ""} ${active ? "is-active" : ""}`}
        disabled={!unlocked && !done}
        onClick={() => onOpen(lesson.id)}
        title={!unlocked && !done ? "Conclua a aula anterior para liberar" : lesson.title}
      >
        <span className={`dot lv-${course.color}`}>{done ? <CheckIcon /> : unlocked ? <PlayIcon /> : <LockIcon />}</span>
        <span className="lesson-title">{lesson.title}</span>
        <span className="mono muted small">{formatMinutes(lesson.seconds)}</span>
      </button>
    </li>
  );
}

export const LockIcon = () => (
  <svg viewBox="0 0 24 24" className="icon" aria-label="Bloqueada">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" />
  </svg>
);
export const CheckIcon = () => (
  <svg viewBox="0 0 24 24" className="icon" aria-label="Concluída">
    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" />
  </svg>
);
export const PlayIcon = () => (
  <svg viewBox="0 0 24 24" className="icon fill" aria-label="Disponível">
    <path d="M8 5.5v13l11-6.5z" />
  </svg>
);
