"use client";

import { FormEvent, useState } from "react";
import type { Stage } from "@/lib/types";

const stages: Stage[] = [
  "Idea",
  "Validación",
  "Construcción",
  "Lanzamiento",
  "Crecimiento",
  "Escalamiento"
];

type Props = {
  onClose: () => void;
  onCreate: (values: {
    name: string;
    idea: string;
    stage: Stage;
    goal90: string;
  }) => Promise<void>;
};

export default function ProjectModal({ onClose, onCreate }: Props) {
  const [name, setName] = useState("");
  const [idea, setIdea] = useState("");
  const [stage, setStage] = useState<Stage>("Idea");
  const [goal90, setGoal90] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onCreate({ name, idea, stage, goal90 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No fue posible crear el proyecto.");
      setBusy(false);
    }
  }

  return (
    <div className="modalBackdrop">
      <form className="modal" onSubmit={submit}>
        <div className="kicker">Momento mágico</div>
        <h1>Convierte tu idea en un proyecto.</h1>
        <p className="muted">
          No necesitas ordenarla. Escribe libremente; EDOS hará el trabajo pesado.
        </p>

        <div className="field">
          <label>Nombre provisional</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Ej. Academia de Hidroponía"
          />
        </div>

        <div className="field">
          <label>Cuéntame qué quieres construir</label>
          <textarea
            className="textarea"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            required
            placeholder="Explícalo como si hablaras con un amigo..."
          />
        </div>

        <div className="field">
          <label>¿Dónde estás hoy?</label>
          <div className="options">
            {stages.map((item) => (
              <button
                type="button"
                key={item}
                className={`option ${stage === item ? "selected" : ""}`}
                onClick={() => setStage(item)}
              >
                <strong>{item}</strong>
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>¿Qué sería una victoria dentro de 90 días?</label>
          <textarea
            className="textarea"
            style={{minHeight:100}}
            value={goal90}
            onChange={(e) => setGoal90(e.target.value)}
            required
            placeholder="Ej. Tener mi oferta lista y conseguir las primeras ventas."
          />
        </div>

        {error && <div className="error">{error}</div>}

        <div className="btnRow">
          <button type="button" className="btn btnOutline" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btnPrimary" disabled={busy}>
            {busy ? "Creando..." : "Crear proyecto"}
          </button>
        </div>
      </form>
    </div>
  );
}
