"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthPageInner />
    </Suspense>
  );
}

function AuthPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "signup">(
    params.get("mode") === "signup" ? "signup" : "login"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/dashboard");
    });
  }, [router]);

  async function recoverPassword() {
    if (!email) { setError("Escribe tu correo primero."); return; }
    setBusy(true); setError(""); setMessage("");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    });
    setBusy(false);
    if (error) setError(error.message);
    else setMessage("Te enviamos un enlace para cambiar tu contraseña.");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } }
        });
        if (error) throw error;
        setMessage(
          "Cuenta creada. Revisa tu correo para confirmar el acceso si la confirmación está activada."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        router.replace("/dashboard");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "No fue posible completar el acceso.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="authPage">
      <section className="authIntro">
        <Link href="/" className="brand">
          <div className="brandMark">X</div>
          <div>EDOS<small>by XConecta</small></div>
        </Link>
        <div>
          <div className="kicker" style={{color:"#c4b5fd"}}>Construyamos</div>
          <h1>Tu empresa no necesita más ruido. Necesita dirección.</h1>
          <p>
            Crea tu proyecto, dile a EDOS dónde estás y recibe una prioridad
            concreta para avanzar hoy.
          </p>
        </div>
        <small style={{color:"#94a3b8"}}>XConecta · xconecta.net · EDOS v0.2</small>
      </section>

      <section className="authPanel">
        <form className="authCard" onSubmit={submit}>
          <div className="kicker">{mode === "signup" ? "Crear cuenta" : "Bienvenido de nuevo"}</div>
          <h1>{mode === "signup" ? "Empieza a construir." : "Continúa donde lo dejaste."}</h1>
          <p className="muted">
            {mode === "signup"
              ? "Tu primer proyecto quedará guardado en la nube."
              : "Ingresa para ver tus proyectos y el siguiente paso."}
          </p>

          {mode === "signup" && (
            <div className="field">
              <label>Nombre</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Tu nombre"
              />
            </div>
          )}

          <div className="field">
            <label>Correo electrónico</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="tu@correo.com"
            />
          </div>

          <div className="field">
            <label>Contraseña</label>
            <input
              className="input"
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Mínimo 8 caracteres"
            />
          </div>

          {error && <div className="error">{error}</div>}
          {message && <div className="success">{message}</div>}

          <div className="btnRow">
            <button className="btn btnPrimary btnFull" disabled={busy}>
              {busy ? "Procesando..." : mode === "signup" ? "Crear mi cuenta" : "Ingresar"}
            </button>
          </div>

          {mode === "login" && (
            <p style={{fontSize:13, marginTop:14}}>
              <button type="button" className="linkButton" onClick={recoverPassword}>
                Olvidé mi contraseña
              </button>
            </p>
          )}

          <p className="muted" style={{fontSize:13, marginTop:18}}>
            {mode === "signup" ? "¿Ya tienes cuenta?" : "¿Todavía no tienes cuenta?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "signup" ? "login" : "signup");
                setError("");
                setMessage("");
              }}
              style={{border:0, background:"transparent", color:"#5546dc", fontWeight:750, padding:0}}
            >
              {mode === "signup" ? "Ingresar" : "Crear cuenta"}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}
