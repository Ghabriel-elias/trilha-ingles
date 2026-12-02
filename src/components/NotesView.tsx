import { useState } from "react";
import type { Progress } from "../App";
import { courseByKey, lessonById } from "../lib/courses";
import { downloadFile, toCsv } from "../lib/csv";
import { toKey } from "../lib/dates";
import type { VocabItem } from "../types";

interface Props {
  progress: Progress;
  onOpen: (id: string) => void;
  onRemoveWord: (id: string) => void;
  onSetNotionUrl: (url: string) => void;
  onMarkExported: (noteIds: string[], vocabIds: string[], at: number) => void;
}

const templateUrl = `${import.meta.env.BASE_URL}trilha-ingles-notion.zip`;

export function NotesView({ progress, onOpen, onRemoveWord, onSetNotionUrl, onMarkExported }: Props) {
  const { profile } = progress;
  const notes = Object.entries(profile.notes ?? {}).filter(([, n]) => n.text.trim());
  const vocab = profile.vocab ?? [];
  const [url, setUrl] = useState(profile.notionUrl ?? "");
  const [exported, setExported] = useState<string | null>(null);

  const pendingNotes = notes.filter(([, n]) => !n.exportedAt || n.updatedAt > n.exportedAt);
  const pendingVocab = vocab.filter((v) => !v.exportedAt);

  const lessonLabel = (id: string) => {
    const l = lessonById.get(id);
    if (!l) return { title: "", module: "" };
    const c = courseByKey.get(l.courseKey)!;
    return { title: l.title, module: `${c.teacher} · ${c.name}` };
  };

  const exportAll = () => {
    const now = Date.now();
    const stamp = toKey(new Date());
    const safeName = profile.name.replace(/[^\p{L}\p{N}]+/gu, "-");
    if (pendingNotes.length) {
      const rows = [["Título", "Data", "Aula", "Módulo", "Nota", "Link"]];
      for (const [id, n] of pendingNotes) {
        const { title, module } = lessonLabel(id);
        rows.push([title.slice(0, 80), toKey(new Date(n.updatedAt)), title, module, n.text, `https://www.youtube.com/watch?v=${id}`]);
      }
      downloadFile(`anotacoes-${safeName}-${stamp}.csv`, toCsv(rows));
    }
    if (pendingVocab.length) {
      const rows = [["Palavra", "Tradução", "Exemplo", "Aula", "Data", "Revisada"]];
      for (const v of pendingVocab) {
        rows.push([v.word, v.translation, v.example, lessonLabel(v.lessonId).title, toKey(new Date(v.createdAt)), "No"]);
      }
      downloadFile(`vocabulario-${safeName}-${stamp}.csv`, toCsv(rows));
    }
    onMarkExported(
      pendingNotes.map(([id]) => id),
      pendingVocab.map((v) => v.id),
      now,
    );
    setExported(
      `Exportado: ${pendingNotes.length} ${pendingNotes.length === 1 ? "anotação" : "anotações"} e ${pendingVocab.length} ${
        pendingVocab.length === 1 ? "palavra" : "palavras"
      }. Agora mescle os arquivos no Notion.`,
    );
  };

  return (
    <div className="notes-view">
      <section className="notion-row">
        <div className="card">
          <p className="eyebrow">Passo 1 · uma vez só</p>
          <h2>Modelo do Notion</h2>
          <p className="muted">
            Tabelas de Aulas (as 258 da trilha), Anotações, Vocabulário e Diário de estudos. No Notion: menu{" "}
            <b>Importar → Markdown e CSV</b> e escolha o arquivo .zip.
          </p>
          <a className="btn primary" href={templateUrl} download>
            Baixar modelo do Notion
          </a>
        </div>

        <div className="card">
          <p className="eyebrow">Passo 2 · seu atalho</p>
          <h2>Meu Notion</h2>
          <p className="muted">Cole o link da sua página da trilha no Notion. Aparece um botão no topo do site para abrir direto.</p>
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              onSetNotionUrl(url.trim());
            }}
          >
            <input id="notion-url" placeholder="https://www.notion.so/..." value={url} onChange={(e) => setUrl(e.target.value)} />
            <button className="btn ghost small" type="submit">
              Salvar
            </button>
          </form>
          {profile.notionUrl && (
            <a className="chip strong" href={profile.notionUrl} target="_blank" rel="noreferrer">
              Abrir meu Notion ↗
            </a>
          )}
        </div>

        <div className="card">
          <p className="eyebrow">Passo 3 · sempre que quiser</p>
          <h2>Exportar para o Notion</h2>
          <p className="muted">
            Baixa só o que é novo desde a última vez. No Notion, abra a tabela <b>Anotações</b> ou <b>Vocabulário</b> e use{" "}
            <b>⋯ → Mesclar com CSV</b>.
          </p>
          <p className="mono small">
            {pendingNotes.length} {pendingNotes.length === 1 ? "anotação nova" : "anotações novas"} · {pendingVocab.length}{" "}
            {pendingVocab.length === 1 ? "palavra nova" : "palavras novas"}
          </p>
          <button className="btn primary" disabled={!pendingNotes.length && !pendingVocab.length} onClick={exportAll}>
            Exportar para o Notion
          </button>
          {exported && <p className="ok-note small">{exported}</p>}
        </div>
      </section>

      <section className="card">
        <div className="card-title">
          <h2>Vocabulário</h2>
          <span className="muted mono small">{vocab.length} {vocab.length === 1 ? "palavra" : "palavras"}</span>
        </div>
        {vocab.length === 0 ? (
          <p className="muted">Nenhuma palavra ainda. Adicione na aba Hoje, embaixo de cada aula.</p>
        ) : (
          <div className="table-wrap">
            <table className="vocab-table">
              <thead>
                <tr>
                  <th>Palavra</th>
                  <th>Tradução</th>
                  <th>Exemplo</th>
                  <th>Aula</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {[...vocab].reverse().map((v: VocabItem) => (
                  <tr key={v.id}>
                    <td>
                      <b>{v.word}</b>
                    </td>
                    <td>{v.translation}</td>
                    <td className="muted">{v.example}</td>
                    <td>
                      <button className="link" onClick={() => onOpen(v.lessonId)}>
                        {lessonLabel(v.lessonId).title.slice(0, 40)}
                      </button>
                    </td>
                    <td>
                      <button className="icon-btn small" aria-label={`Remover ${v.word}`} onClick={() => onRemoveWord(v.id)}>
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-title">
          <h2>Anotações</h2>
          <span className="muted mono small">{notes.length} {notes.length === 1 ? "aula anotada" : "aulas anotadas"}</span>
        </div>
        {notes.length === 0 ? (
          <p className="muted">Nenhuma anotação ainda. Escreva na aba Hoje, embaixo do vídeo.</p>
        ) : (
          <ul className="notes-list">
            {notes
              .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
              .map(([id, n]) => {
                const { title, module } = lessonLabel(id);
                return (
                  <li key={id}>
                    <button className="note-head" onClick={() => onOpen(id)}>
                      <b>{title}</b>
                      <span className="muted small">{module}</span>
                    </button>
                    <p className="note-text">{n.text}</p>
                  </li>
                );
              })}
          </ul>
        )}
      </section>
    </div>
  );
}
