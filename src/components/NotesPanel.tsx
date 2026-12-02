import { useEffect, useRef, useState } from "react";
import type { Note, TrailLesson } from "../types";

interface Props {
  lesson: TrailLesson;
  note?: Note;
  onSave: (lessonId: string, text: string) => void;
}

// Remounted per lesson by the parent (key = lesson id); unsaved text is flushed on unmount.
export function NotesPanel({ lesson, note, onSave }: Props) {
  const [text, setText] = useState(note?.text ?? "");
  const saved = note?.text ?? "";
  const latest = useRef({ text, saved, onSave, id: lesson.id });
  latest.current = { text, saved, onSave, id: lesson.id };

  useEffect(() => {
    if (text === saved) return;
    const t = window.setTimeout(() => onSave(lesson.id, text), 600);
    return () => window.clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      const l = latest.current;
      if (l.text !== l.saved) l.onSave(l.id, l.text);
    },
    [],
  );

  const status = text !== saved ? "salvando…" : note?.updatedAt ? `salvo ${new Date(note.updatedAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}` : "";

  return (
    <div className="card notes-card">
      <div className="card-title">
        <p className="eyebrow">Minhas anotações desta aula</p>
        <span className="muted small mono">{status}</span>
      </div>
      <textarea
        id={`note-${lesson.id}`}
        className="note-input"
        rows={6}
        placeholder="Escreva o que aprendeu: palavras novas, regras, frases, dúvidas…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
    </div>
  );
}
