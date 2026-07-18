"use client";

import { useState } from "react";
import type { GPSAnalysis, Project } from "@/lib/types";
import { supabase } from "@/lib/supabase";

type Props = {
  project: Project;
  onApplied: (project: Project) => void;
};

export default function GPSPanel({ project, onApplied }: Props) {
  const [blocker, setBlocker] = useState(project.blocker ?? "");
  const [analysis, setAnalysis] = useState<GPSAnalysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function analyze() {
    if (!blocker.trim()) {
      setError("Escribe qué te está frenando.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error("Tu sesión expiró. Vuelve a ingresar.");

      const response = await fetch("/api/gps", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          projectId: project.id,
          blocker
        })
      });

      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "No fue posible analizar el proyecto.");
      setAnalysis(payload.analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado.");
    } finally {
      setBusy(false);
    }
  }

  async function applyAnalysis() {
    if (!analysis) return;
    setBusy(true);
    setError("");

    const updates = {
      blocker,
      problem: analysis.primary_problem,
      customer: analysis.first_customer,
      value_proposition: analysis.opportunity,
      stage: analysis.recommended_stage,
      next_step: analysis.next_step,
      progress: Math.max(project.progress, 35),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from("projects")
      .update(updates)
      .eq("id", project.id)
      .select()
      .single();

    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    await supabase.from("decisions").insert({
      project_id: project.id, user_id: project.user_id,
      title: "Dirección definida por Business GPS", context: blocker,
      decision: analysis.priority, next_step: analysis.next_step, source: "gps"
    });
    await supabase.from("missions").insert({
      project_id: project.id, user_id: project.user_id,
      title: analysis.next_step, description: analysis.priority,
      completion_criteria: analysis.completion_criteria, priority: 1
    });
    onApplied(data as Project);
  }

  return (
    <div className="gpsLayout">
      <section className="chatPanel">
        <div className="message edos">
          <strong>EDOS</strong><br />
          Ya sé dónde estás y hacia dónde quieres ir. Ahora necesito identificar
          el bloqueo que más frena tu avance.
        </div>

        {!analysis && (
          <>
            <div className="field">
              <label>¿Qué es lo que más te frena hoy?</label>
              <textarea
                className="textarea"
                value={blocker}
                onChange={(e) => setBlocker(e.target.value)}
                placeholder="Ej. No sé qué producto elegir, temo invertir mal o no sé cómo conseguir visibilidad."
              />
            </div>
            {error && <div className="error">{error}</div>}
            <div className="btnRow">
              <button className="btn btnPrimary" onClick={analyze} disabled={busy}>
                {busy ? "EDOS está pensando..." : "Encontrar mi siguiente paso"}
              </button>
            </div>
            {busy && <div className="loading"><span className="dotPulse">Analizando contexto</span></div>}
          </>
        )}

        {analysis && (
          <>
            <div className="message user">{blocker}</div>
            <div className="message edos">
              <strong>EDOS</strong><br />
              {analysis.understanding}
            </div>
            <div className="analysisGrid">
              <div className="analysisItem"><strong>Objetivo real</strong>{analysis.real_goal}</div>
              <div className="analysisItem"><strong>Problema principal</strong>{analysis.primary_problem}</div>
              <div className="analysisItem"><strong>Primer cliente</strong>{analysis.first_customer}</div>
              <div className="analysisItem"><strong>Oportunidad</strong>{analysis.opportunity}</div>
              <div className="analysisItem"><strong>Riesgo que debes evitar</strong>{analysis.main_risk}</div>
              <div className="analysisItem"><strong>Prioridad</strong>{analysis.priority}</div>
              <div className="analysisItem"><strong>Siguiente paso</strong>{analysis.next_step}</div>
              <div className="analysisItem"><strong>Terminado cuando...</strong>{analysis.completion_criteria}</div>
            </div>
            <div className="success">{analysis.encouragement}</div>
            {error && <div className="error">{error}</div>}
            <div className="btnRow">
              <button className="btn btnOutline" onClick={() => setAnalysis(null)}>
                Ajustar respuesta
              </button>
              <button className="btn btnPrimary" onClick={applyAnalysis} disabled={busy}>
                Guardar dirección y crear misión
              </button>
            </div>
          </>
        )}
      </section>

      <aside className="card">
        <div className="kicker">Tu mapa actual</div>
        <div className="step done">
          <div className="stepMark">A</div>
          <div><strong>Hoy</strong><p>{project.stage}</p></div>
        </div>
        <div className="step">
          <div className="stepMark">B</div>
          <div><strong>Destino a 90 días</strong><p>{project.goal_90}</p></div>
        </div>
        <div className="step">
          <div className="stepMark">→</div>
          <div><strong>Siguiente paso</strong><p>{project.next_step || "Pendiente del análisis"}</p></div>
        </div>
      </aside>
    </div>
  );
}
