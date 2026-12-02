import { useState } from "react";

interface Props {
  busy: boolean;
  error: string | null;
  cloud: boolean;
  onSubmit: (name: string, password: string) => void;
}

export function LoginModal({ busy, error, cloud, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const ready = name.trim().length > 0 && password.length >= 4;

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready && !busy) onSubmit(name, password);
        }}
      >
        <p className="eyebrow">Trilha de Inglês · 6 meses</p>
        <h2 id="modal-title">Entrar</h2>
        <p className="muted">
          {cloud
            ? "No primeiro acesso sua conta é criada. Depois use o mesmo nome e senha no celular ou no computador para continuar de onde parou."
            : "Seu progresso fica salvo neste navegador."}
        </p>
        <label className="field">
          <span>Nome</span>
          <input id="login-name" autoFocus autoComplete="username" maxLength={30} placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          <span>Senha</span>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Mínimo 4 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="btn primary" type="submit" disabled={!ready || busy}>
          {busy ? "Entrando…" : "Entrar"}
        </button>
        <p className="muted small">Não use uma senha que você usa em outros lugares.</p>
      </form>
    </div>
  );
}
