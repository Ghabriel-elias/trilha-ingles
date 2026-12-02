import type { Progress } from "../App";
import { courseByKey, formatMinutes, lessonById, trail } from "../lib/courses";
import { formatLong } from "../lib/dates";
import type { Note, PlanDay, TrailLesson, VocabItem } from "../types";
import { NotesPanel } from "./NotesPanel";
import { Player } from "./Player";

interface Props {
  progress: Progress;
  plan: PlanDay[];
  selected: TrailLesson;
  current: TrailLesson;
  autoplay: boolean;
  onComplete: (id: string, auto: boolean) => void;
  onOpen: (id: string) => void;
  note?: Note;
  vocab: VocabItem[];
  onSaveNote: (lessonId: string, text: string) => void;
  onAddWord: (item: Omit<VocabItem, "id" | "createdAt">) => void;
  onRemoveWord: (id: string) => void;
}

export function TodayView({
  progress,
  plan,
  selected,
  current,
  autoplay,
  onComplete,
  onOpen,
  note,
  vocab,
  onSaveNote,
  onAddWord,
  onRemoveWord,
}: Props) {
  const { isDone, isUnlocked, todayIndex } = progress;
  const day = plan[todayIndex];
  const course = courseByKey.get(selected.courseKey)!;
  const unlocked = isUnlocked(selected);
  const done = isDone(selected.id);

  const plannedBeforeToday = plan.slice(0, todayIndex).flatMap((d) => d.lessons);
  const plannedUntilToday = [...plannedBeforeToday, ...day.lessons];
  const behind = plannedBeforeToday.filter((id) => !isDone(id)).length;
  const leftToday = day.lessons.filter((id) => !isDone(id)).length;
  const doneCount = trail.filter((l) => isDone(l.id)).length;
  const ahead = doneCount - plannedUntilToday.length;

  const todayLessons = [...day.lessons, ...day.listening].map((id) => lessonById.get(id)!);
  const position = selected.index - courseStart(selected) + 1;

  return (
    <div className="today">
      <section className="stage">
        {unlocked || done ? (
          <Player
            key={progress.profile.name}
            videoId={selected.id}
            autoplay={autoplay}
            onEnded={() => !done && onComplete(selected.id, true)}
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

        <div className="lesson-bar">
          <div className="lesson-head">
            <p className={`level-tag lv-${course.color}`}>
              <span className="pill">{course.level}</span> {course.teacher} · {course.name}
            </p>
            <h1>{selected.title}</h1>
            <p className="muted mono small">
              aula {String(position).padStart(2, "0")}/{String(course.lessons.length).padStart(2, "0")} ·{" "}
              {formatMinutes(selected.seconds)}
            </p>
          </div>
          {(unlocked || done) &&
            (done ? (
              <p className="done-note">
                <CheckIcon /> Concluída
              </p>
            ) : (
              <button className="btn primary big" onClick={() => onComplete(selected.id, false)}>
                Concluir aula
                <ArrowIcon />
              </button>
            ))}
        </div>
        {!done && unlocked && (
          <p className="hint muted small">Quando o vídeo terminar, a aula é concluída e a próxima começa sozinha.</p>
        )}
        {(unlocked || done) && (
          <NotesPanel
            key={selected.id}
            lesson={selected}
            note={note}
            vocab={vocab}
            onSaveNote={onSaveNote}
            onAddWord={onAddWord}
            onRemoveWord={onRemoveWord}
          />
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
      </aside>
    </div>
  );
}

const courseStart = (l: TrailLesson) => {
  const c = courseByKey.get(l.courseKey)!;
  return lessonById.get(c.lessons[0].id)!.index;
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
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
export const CheckIcon = () => (
  <svg viewBox="0 0 24 24" className="icon" aria-label="Concluída">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
export const PlayIcon = () => (
  <svg viewBox="0 0 24 24" className="icon fill" aria-label="Disponível">
    <path d="M8 5.5v13l11-6.5z" />
  </svg>
);
const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
