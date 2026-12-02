import { useState } from "react";
import type { Progress } from "../App";
import { courses, lessonById } from "../lib/courses";

interface Props {
  progress: Progress;
  onOpen: (lessonId: string) => void;
}

const fmt = (t: number) =>
  new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

export function NotesView({ progress, onOpen }: Props) {
  const [query, setQuery] = useState("");
  const notes = progress.profile.notes ?? {};
  const q = query.trim().toLowerCase();

  const groups = courses
    .map((c) => ({
      course: c,
      items: c.lessons
        .map((l, i) => ({ lesson: lessonById.get(l.id)!, n: i + 1, note: notes[l.id] }))
        .filter(({ lesson, note }) => note?.text.trim() && (!q || note.text.toLowerCase().includes(q) || lesson.title.toLowerCase().includes(q))),
    }))
    .filter((g) => g.items.length > 0);

  const total = Object.values(notes).filter((n) => n.text.trim()).length;

  return (
    <div className="notes-view">
      <div className="notes-head">
        <div>
          <h2>Minhas anotações</h2>
          <p className="muted">
            {total === 0
              ? "Você ainda não anotou nada. Escreva embaixo do vídeo de cada aula, na aba Hoje."
              : `${total} ${total === 1 ? "aula anotada" : "aulas anotadas"}. Clique numa aula para assistir de novo e editar a anotação.`}
          </p>
        </div>
        {total > 0 && (
          <input
            className="notes-search"
            type="search"
            placeholder="Buscar nas anotações…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}
      </div>

      {total > 0 && groups.length === 0 && <p className="muted">Nada encontrado para “{query}”.</p>}

      {groups.map(({ course, items }) => (
        <section key={course.key} className="notes-group">
          <p className="eyebrow">
            {course.teacher} · {course.name} · {items.length} {items.length === 1 ? "aula" : "aulas"}
          </p>
          {items.map(({ lesson, n, note }) => (
            <article key={lesson.id} className="card note-item">
              <button className="note-lesson" onClick={() => onOpen(lesson.id)}>
                <span className="mono muted small">aula {String(n).padStart(2, "0")}</span>
                <span className="note-title">{lesson.title}</span>
                <span className="mono muted small">{fmt(note!.updatedAt)}</span>
              </button>
              <p className="note-text">{note!.text}</p>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
