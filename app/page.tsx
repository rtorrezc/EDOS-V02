import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function Home() {
  return (
    <main className="landing">
      <nav className="navbar">
        <div className="brand">
          <div className="brandMark">X</div>
          <div>
            EDOS
            <small>by XConecta</small>
          </div>
        </div>
        <div className="navActions">
          <Link className="btn btnOutline" href="/auth">Ingresar</Link>
          <Link className="btn btnPrimary" href="/auth?mode=signup">Empezar</Link>
        </div>
      </nav>

      <section className="heroLanding">
        <div>
          <div className="kicker">Tu negocio, un paso a la vez</div>
          <h1>
            Siempre sabrás cuál es el{" "}
            <span className="gradientText">siguiente paso correcto.</span>
          </h1>
          <p>
            EDOS convierte una idea desordenada en un proyecto claro, guarda tu
            progreso y utiliza inteligencia artificial para ayudarte a decidir,
            construir y avanzar sin sentirte abrumado.
          </p>
          <div className="heroButtons">
            <Link className="btn btnPrimary" href="/auth?mode=signup">
              Construir mi proyecto
            </Link>
            <Link className="btn btnLight" href="/auth">
              Ya tengo una cuenta
            </Link>
          </div>
          <div className="trustLine">
            <span><CheckCircle2 size={16}/> Claridad antes que complejidad</span>
            <span><CheckCircle2 size={16}/> Progreso visible</span>
            <span><CheckCircle2 size={16}/> Dirección mediante IA</span>
          </div>
        </div>
      </section>
    </main>
  );
}
