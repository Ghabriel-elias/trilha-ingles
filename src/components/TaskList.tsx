import type { Progress } from "../App";
import type { PlanDay } from "../types";

interface Props {
  day: PlanDay;
  progress: Progress;
  onToggle: (date: string, taskId: string) => void;
}

export function TaskList({ day, progress, onToggle }: Props) {
  const checked = progress.profile.tasks[day.date] ?? [];
  return (
    <ul className="tasks">
      {day.tasks.map((t) => {
        const on = checked.includes(t.id);
        return (
          <li key={t.id} className={on ? "on" : ""}>
            <label>
              <input type="checkbox" id={`task-${t.id}`} checked={on} onChange={() => onToggle(day.date, t.id)} />
              <span>{t.text}</span>
            </label>
            {t.link && (
              <a href={t.link.href} target="_blank" rel="noreferrer" className="task-link">
                {t.link.label} ↗
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
