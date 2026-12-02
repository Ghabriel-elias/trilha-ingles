import { useState } from "react";
import type { Progress } from "../App";
import { formatMinutes, lessonById } from "../lib/courses";
import { formatDate, formatLong, weekdayShort } from "../lib/dates";
import type { PlanDay } from "../types";
import { LessonRow } from "./TodayView";
import { TaskList } from "./TaskList";

const MONTH_GOALS = [
  "Base: sons, palavras do dia a dia e as primeiras frases.",
  "Gramática essencial: verbos, perguntas e respostas simples.",
  "Nível A1 completo e começo das conversas com IA.",
  "Nível A2 e escuta diária em inglês com a BBC.",
  "Nível B1: falar sobre rotina, trabalho e opiniões.",
  "Nível B2 e teste de nível para medir a evolução.",
];

interface Props {
  progress: Progress;
  plan: PlanDay[];
  onOpen: (id: string) => void;
  onToggleTask: (date: string, taskId: string) => void;
}

export function PlanView({ progress, plan, onOpen, onToggleTask }: Props) {
  const today = plan[progress.todayIndex];
  const [month, setMonth] = useState(today.month);
  const [openDay, setOpenDay] = useState<number>(today.index);

  const days = plan.filter((d) => d.month === month);
  const weeks = [...new Set(days.map((d) => d.week))];
  const detail = plan[openDay];

  const dayState = (d: PlanDay) => {
    const ids = [...d.lessons, ...d.listening];
    const done = ids.length > 0 && ids.every((id) => progress.isDone(id));
    if (d.index === progress.todayIndex) return "is-today";
    if (done) return "is-done";
    if (d.index < progress.todayIndex && !d.isReview) return "is-missed";
    return "is-future";
  };

  return (
    <div className="plan">
      <div className="months" role="tablist" aria-label="Meses">
        {[1, 2, 3, 4, 5, 6].map((m) => (
          <button key={m} role="tab" aria-selected={m === month} className={`month ${m === month ? "on" : ""}`} onClick={() => setMonth(m)}>
            <span className="mono">Mês {m}</span>
          </button>
        ))}
      </div>
      <p className="month-goal">
        <b>Meta do mês {month}:</b> {MONTH_GOALS[month - 1]}
      </p>

      <div className="weeks">
        {weeks.map((w) => (
          <div key={w} className="week">
            <p className="week-label mono">Semana {w}</p>
            <div className="days">
              {days
                .filter((d) => d.week === w)
                .map((d) => {
                  const secs = [...d.lessons, ...d.listening].reduce((a, id) => a + (lessonById.get(id)?.seconds ?? 0), 0);
                  return (
                    <button
                      key={d.index}
                      className={`day ${dayState(d)} ${d.index === openDay ? "open" : ""}`}
                      onClick={() => setOpenDay(d.index)}
                    >
                      <span className="day-top">
                        <span className="wd">{weekdayShort(d.weekday)}</span>
                        <span className="mono">{formatDate(d.date)}</span>
                      </span>
                      <span className="day-body">
                        {d.isReview
                          ? "Revisão"
                          : `${d.lessons.length + d.listening.length} ${d.lessons.length + d.listening.length === 1 ? "aula" : "aulas"}`}
                      </span>
                      <span className="day-foot mono">{d.isReview ? "descanso" : formatMinutes(secs)}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      {detail && (
        <div className="card day-detail">
          <p className="eyebrow">
            Dia {detail.index + 1} · Semana {detail.week} · Mês {detail.month}
          </p>
          <h2 className="cap">{formatLong(detail.date)}</h2>
          {detail.isReview ? (
            <p className="muted">Dia de revisão e descanso.</p>
          ) : (
            <ul className="lesson-list compact">
              {[...detail.lessons, ...detail.listening].map((id) => (
                <LessonRow key={id} lesson={lessonById.get(id)!} progress={progress} onOpen={onOpen} />
              ))}
            </ul>
          )}
          <TaskList day={detail} progress={progress} onToggle={onToggleTask} />
        </div>
      )}
    </div>
  );
}
