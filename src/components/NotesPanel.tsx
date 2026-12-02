import { useEffect, useRef, useState } from "react";
import type { Note, TrailLesson, VocabItem } from "../types";

interface Props {
  lesson: TrailLesson;
  note?: Note;
  vocab: VocabItem[];
  onSaveNote: (lessonId: string, text: string) => void;
  onAddWord: (item: Omit<VocabItem, "id" | "createdAt">) => void;
  onRemoveWord: (id: string) => void;
}

export function NotesPanel({ lesson, note, vocab, onSaveNote, onAddWord, onRemoveWord }: Props) {
  const [text, setText] = useState(note?.text ?? "");
  const [word, setWord] = useState("");
  const [translation, setTranslation] = useState("");
  const [example, setExample] = useState("");

  // The parent remounts this panel per lesson (key = lesson id); unsaved text is flushed on unmount.
  const latest = useRef({ text, saved: note?.text ?? "", save: onSaveNote, id: lesson.id });
  latest.current = { text, saved: note?.text ?? "", save: onSaveNote, id: lesson.id };

  useEffect(() => {
    if (text === (note?.text ?? "")) return;
    const t = window.setTimeout(() => onSaveNote(lesson.id, text), 500);
    return () => window.clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      const l = latest.current;
      if (l.text !== l.saved) l.save(l.id, l.text);
    },
    [],
  );

  const words = vocab.filter((v) => v.lessonId === lesson.id);

  return (
    <div className="notes-panel">
      <div className="card">
        <div className="card-title">
          <p className="eyebrow">Anotações desta aula</p>
          <span className="muted small mono">{text === (note?.text ?? "") && note ? "salvo" : text ? "salvando…" : ""}</span>
        </div>
        <textarea
          id={`note-${lesson.id}`}
          className="note-input"
          rows={5}
          placeholder="Escreva o que aprendeu: regras, frases, dúvidas…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div className="card">
        <p className="eyebrow">Vocabulário desta aula</p>
        <form
          className="vocab-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!word.trim()) return;
            onAddWord({ word: word.trim(), translation: translation.trim(), example: example.trim(), lessonId: lesson.id });
            setWord("");
            setTranslation("");
            setExample("");
          }}
        >
          <input id="vocab-word" placeholder="Palavra (ex.: although)" value={word} onChange={(e) => setWord(e.target.value)} />
          <input id="vocab-translation" placeholder="Tradução" value={translation} onChange={(e) => setTranslation(e.target.value)} />
          <input id="vocab-example" className="wide" placeholder="Frase de exemplo (opcional)" value={example} onChange={(e) => setExample(e.target.value)} />
          <button className="btn primary small" type="submit" disabled={!word.trim()}>
            Adicionar
          </button>
        </form>
        {words.length > 0 && (
          <ul className="vocab-list">
            {words.map((w) => (
              <li key={w.id}>
                <span>
                  <b>{w.word}</b> {w.translation && <span className="muted">· {w.translation}</span>}
                  {w.example && <span className="vocab-example">{w.example}</span>}
                </span>
                <button className="icon-btn small" aria-label={`Remover ${w.word}`} onClick={() => onRemoveWord(w.id)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
