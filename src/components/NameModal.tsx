import { useState } from "react";

interface Props {
  existing: string[];
  onPick: (name: string) => void;
  onCreate: (name: string) => void;
  onClose?: () => void;
}

export function NameModal({ existing, onPick, onCreate, onClose }: Props) {
  const [name, setName] = useState("");
  const clean = name.trim();
  const taken = existing.some((n) => n.toLowerCase() === clean.toLowerCase());

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault();
          if (!clean) return;
          if (taken) onPick(existing.find((n) => n.toLowerCase() === clean.toLowerCase())!);
          else onCreate(clean);
        }}
      >
        <p className="eyebrow">Trilha de Inglês · 6 meses</p>
        <h2 id="modal-title">Como você se chama?</h2>
        <p className="muted">
          Seu progresso fica salvo neste navegador com o seu nome. Cada pessoa tem a própria trilha.
        </p>
        <input
          id="profile-name"
          autoFocus
          maxLength={30}
          placeholder="Seu nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="btn primary" type="submit" disabled={!clean}>
          {taken ? `Continuar como ${clean}` : "Começar a trilha"}
        </button>

        {existing.length > 0 && (
          <div className="profiles">
            <p className="label">Ou continue como</p>
            <div className="chips">
              {existing.map((n) => (
                <button type="button" key={n} className="chip" onClick={() => onPick(n)}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}
        {onClose && (
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancelar
          </button>
        )}
      </form>
    </div>
  );
}
