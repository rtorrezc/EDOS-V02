import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { GPSAnalysis } from "@/lib/types";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `
Eres EDOS, Director Estratégico de XConecta. Tu función es transformar ideas
desordenadas en dirección empresarial clara y accionable.

Principios:
- Claridad antes que cantidad.
- Una sola prioridad principal.
- No uses jerga innecesaria.
- No prometas dinero fácil ni resultados garantizados.
- Comprende antes de recomendar.
- Diferencia síntomas de causas.
- Sé honesto con riesgos y supuestos.
- La complejidad pertenece al sistema; la claridad al fundador.
- Entrega pasos pequeños, medibles y de alto impacto.
- Responde siempre en español neutro.

Devuelve únicamente JSON válido con estas propiedades:
understanding, real_goal, primary_problem, first_customer, opportunity,
main_risk, recommended_stage, priority, next_step, completion_criteria,
encouragement.

recommended_stage debe ser exactamente uno de:
Idea, Validación, Construcción, Lanzamiento, Crecimiento, Escalamiento.

No incluyas markdown, explicaciones externas ni claves adicionales.
`;

function isAnalysis(value: unknown): value is GPSAnalysis {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  const required = [
    "understanding", "real_goal", "primary_problem", "first_customer",
    "opportunity", "main_risk", "recommended_stage", "priority",
    "next_step", "completion_criteria", "encouragement"
  ];
  return required.every((key) => typeof record[key] === "string");
}

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Sesión no autorizada." }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (!supabaseUrl || !supabaseKey || !openaiKey) {
      return NextResponse.json(
        { error: "La aplicación todavía no está configurada completamente." },
        { status: 500 }
      );
    }

    const token = authorization.slice("Bearer ".length);
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false }
    });

    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) {
      return NextResponse.json({ error: "La sesión expiró." }, { status: 401 });
    }

    const body = await request.json();
    const projectId = String(body.projectId || "");
    const blocker = String(body.blocker || "").trim();

    if (!projectId || !blocker) {
      return NextResponse.json(
        { error: "Faltan el proyecto o el bloqueo." },
        { status: 400 }
      );
    }

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .eq("user_id", userData.user.id)
      .single();

    if (projectError || !project) {
      return NextResponse.json({ error: "Proyecto no encontrado." }, { status: 404 });
    }

    const userContext = `
PROYECTO:
Nombre: ${project.name}
Idea original: ${project.idea}
Etapa declarada: ${project.stage}
Meta a 90 días: ${project.goal_90}
Bloqueo expresado: ${blocker}

Analiza el contexto y encuentra el siguiente paso correcto.
`;

    const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5-mini",
        instructions: SYSTEM_PROMPT,
        input: userContext
      })
    });

    if (!openaiResponse.ok) {
      const detail = await openaiResponse.text();
      console.error("OpenAI error:", detail);
      return NextResponse.json(
        { error: "EDOS no pudo completar el análisis de IA." },
        { status: 502 }
      );
    }

    const responseData = await openaiResponse.json();
    const outputText =
      responseData.output_text ??
      responseData.output
        ?.flatMap((item: any) => item.content ?? [])
        ?.find((item: any) => item.type === "output_text")
        ?.text;

    if (!outputText) {
      return NextResponse.json(
        { error: "La IA no devolvió un análisis válido." },
        { status: 502 }
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(outputText);
    } catch {
      const cleaned = outputText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      parsed = JSON.parse(cleaned);
    }

    if (!isAnalysis(parsed)) {
      return NextResponse.json(
        { error: "El análisis recibido no cumple el formato de EDOS." },
        { status: 502 }
      );
    }

    const usage = responseData.usage || {};
    await supabase.from("ai_usage").insert({
      user_id: userData.user.id,
      project_id: project.id,
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      input_tokens: usage.input_tokens || 0,
      output_tokens: usage.output_tokens || 0,
      total_tokens: usage.total_tokens || 0
    });

    return NextResponse.json({ analysis: parsed });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Ocurrió un error inesperado en el Business GPS." },
      { status: 500 }
    );
  }
}
