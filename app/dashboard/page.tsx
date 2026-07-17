"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Compass,
  FolderKanban,
  Home,
  LogOut,
  Plus,
  Sparkles,
  TrendingUp
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Project, Stage } from "@/lib/types";
import ProjectModal from "@/components/ProjectModal";
import GPSPanel from "@/components/GPSPanel";

type View = "home" | "project" | "gps" | "progress";

export default function DashboardPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [view, setView] = useState<View>("home");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const activeProject = projects.find((p) => p.id === activeId) ?? projects[0] ?? null;

  const loadProjects = useCallback(async () => {
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) {
      router.replace("/auth");
      return;
    }
    setUserEmail(authData.user.email ?? "");

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("updated_at", { ascending: false });

    if (!error && data) {
      const typed = data as Project[];
      setProjects(typed);
      if (typed.length && !activeId) setActiveId(typed[0].id);
    }
    setLoading(false);
  }, [router, activeId]);

  useEffect(() => {
    loadProjects();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/auth");
    });
    return () => data.subscription.unsubscribe();
  }, [loadProjects, router]);

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/auth");
  }

  async function createProject(values: {
    name: string;
    idea: string;
    stage: Stage;
    goal90: string;
  }) {
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user) throw new Error("No hay una sesión activa.");

    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: authData.user.id,
        name: values.name,
        idea: values.idea,
        stage: values.stage,
        goal_90: values.goal90,
        progress: 20,
        next_step: "Completar el Business GPS para definir la primera prioridad."
      })
      .select()
      .single();

    if (error) throw error;
    const created = data as Project;
    setProjects((current) => [created, ...current]);
    setActiveId(created.id);
    setShowCreate(false);
    setView("home");
  }

  function updateLocal(project: Project) {
    setProjects((current) =>
      current.map((item) => (item.id === project.id ? project : item))
    );
    setView("home");
  }

  if (loading) {
    return <main className="authPanel"><div className="loading"><span className="dotPulse">Abriendo tu empresa</span></div></main>;
  }

  const nav = [
    { id: "home" as View, label: "Inicio", icon: Home },
    { id: "project" as View, label: "Proyecto", icon: FolderKanban },
    { id: "gps" as View, label: "Business GPS", icon: Compass },
    { id: "progress" as View, label: "Progreso", icon: TrendingUp }
  ];

  return (
    <>
      <div className="mobileHeader">
        <div className="brand"><div className="brandMark">X</div><div>EDOS</div></div>
        <button className="btn btnLight" onClick={() => setShowCreate(true)}><Plus size={16}/></button>
      </div>
      <div className="appShell">
        <aside className="sidebar">
          <div className="brand">
            <div className="brandMark">X</div>
            <div>EDOS<small>by XConecta</small></div>
          </div>

          <nav>
            {nav.map(({id, label, icon: Icon}) => (
              <button
                key={id}
                className={`navButton ${view === id ? "active" : ""}`}
                onClick={() => setView(id)}
                disabled={!activeProject && id !== "home"}
              >
                <Icon size={18}/>{label}
              </button>
            ))}
            <button className="navButton" onClick={() => setShowCreate(true)}>
              <Plus size={18}/>Nuevo proyecto
            </button>
          </nav>

          <div className="sidebarFooter">
            <strong>XConecta</strong><br />
            xconecta.net<br /><br />
            EDOS v0.2 · Cloud + AI
          </div>
        </aside>

        <main className="main">
          <div className="topbar">
            <div>
              <h1>{activeProject?.name ?? "Tu espacio de construcción"}</h1>
              <p>{activeProject ? "Continúa exactamente donde lo dejaste." : "Crea tu primer proyecto para comenzar."}</p>
            </div>
            <div style={{display:"flex", alignItems:"center", gap:8}}>
              <div className="userPill">{userEmail}</div>
              <button className="btn btnOutline" onClick={signOut} aria-label="Cerrar sesión">
                <LogOut size={17}/>
              </button>
            </div>
          </div>

          {!activeProject ? (
            <section className="emptyState">
              <Sparkles size={34} color="#6d5dfc"/>
              <h2>Tu primera idea está a un paso de convertirse en proyecto.</h2>
              <p className="muted">EDOS organizará el contexto y te mostrará una sola prioridad.</p>
              <button className="btn btnPrimary" onClick={() => setShowCreate(true)}>
                Crear mi primer proyecto
              </button>
            </section>
          ) : (
            <>
              {view === "home" && <HomeView project={activeProject} onGPS={() => setView("gps")} />}
              {view === "project" && <ProjectView project={activeProject} projects={projects} onSelect={setActiveId} />}
              {view === "gps" && <GPSPanel project={activeProject} onApplied={updateLocal} />}
              {view === "progress" && <ProgressView project={activeProject} />}
            </>
          )}
        </main>
      </div>

      {showCreate && (
        <ProjectModal onClose={() => setShowCreate(false)} onCreate={createProject} />
      )}
    </>
  );
}

function HomeView({ project, onGPS }: { project: Project; onGPS: () => void }) {
  return (
    <>
      <section className="heroCard">
        <div className="kicker" style={{color:"#c4b5fd"}}>Tu prioridad de hoy</div>
        <h2>{project.next_step || "Completar el Business GPS."}</h2>
        <p>
          EDOS mantiene visible una sola prioridad para ayudarte a avanzar sin
          convertir tu proyecto en una lista interminable.
        </p>
        <div className="btnRow">
          <button className="btn btnLight" onClick={onGPS}>Continuar con EDOS</button>
        </div>
      </section>

      <div className="grid grid3" style={{marginTop:18}}>
        <div className="card">
          <h3>Etapa</h3>
          <div className="metric">{project.stage}</div>
          <span className="badge">● Business GPS</span>
        </div>
        <div className="card">
          <h3>Progreso</h3>
          <div className="metric">{project.progress}%</div>
          <div className="progressTrack">
            <div className="progressBar" style={{width:`${project.progress}%`}}/>
          </div>
        </div>
        <div className="card">
          <h3>Meta a 90 días</h3>
          <p style={{fontWeight:700, lineHeight:1.55}}>{project.goal_90}</p>
        </div>
      </div>

      <div className="grid grid2" style={{marginTop:18}}>
        <div className="card">
          <h3>Lo que ya lograste</h3>
          <Step done mark="✓" title="Idea capturada" text="EDOS guardó tu punto de partida."/>
          <Step done mark="✓" title="Proyecto creado" text={`${project.name} ya existe en la nube.`}/>
          <Step done={Boolean(project.problem)} mark={project.problem ? "✓" : "3"} title="Dirección inicial" text={project.problem || "Pendiente del Business GPS."}/>
        </div>
        <div className="card">
          <h3>El camino simple</h3>
          <Step mark="1" title="Problema principal" text="Definir qué problema valioso resolverás."/>
          <Step mark="2" title="Primer cliente" text="Elegir a quién ayudar primero."/>
          <Step mark="3" title="Oferta inicial" text="Transformar la idea en una propuesta clara."/>
        </div>
      </div>
    </>
  );
}

function ProjectView({
  project,
  projects,
  onSelect
}: {
  project: Project;
  projects: Project[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid grid2">
      <section className="card">
        <h3>Proyecto activo</h3>
        <div className="field">
          <label>Cambiar de proyecto</label>
          <select className="select" value={project.id} onChange={(e) => onSelect(e.target.value)}>
            {projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div className="analysisGrid">
          <div className="analysisItem"><strong>Etapa</strong>{project.stage}</div>
          <div className="analysisItem"><strong>Meta a 90 días</strong>{project.goal_90}</div>
          <div className="analysisItem"><strong>Problema</strong>{project.problem || "Pendiente"}</div>
          <div className="analysisItem"><strong>Primer cliente</strong>{project.customer || "Pendiente"}</div>
          <div className="analysisItem"><strong>Propuesta inicial</strong>{project.value_proposition || "Pendiente"}</div>
        </div>
      </section>
      <section className="card">
        <h3>Idea original</h3>
        <p className="muted" style={{lineHeight:1.75}}>{project.idea}</p>
      </section>
    </div>
  );
}

function ProgressView({ project }: { project: Project }) {
  return (
    <section className="card">
      <div className="kicker">Momentum</div>
      <h2>Cada sesión debe dejar tu negocio mejor que antes.</h2>
      <p className="muted">El progreso se mide por decisiones tomadas y activos creados, no por información consumida.</p>
      <div className="progressTrack" style={{margin:"22px 0"}}>
        <div className="progressBar" style={{width:`${project.progress}%`}}/>
      </div>
      <Step done mark="✓" title="Proyecto creado" text="Nombre, idea, etapa y meta guardados."/>
      <Step done={Boolean(project.blocker)} mark={project.blocker ? "✓" : "2"} title="Bloqueo identificado" text={project.blocker || "Todavía pendiente."}/>
      <Step done={Boolean(project.problem)} mark={project.problem ? "✓" : "3"} title="Dirección estratégica" text={project.problem || "Todavía pendiente."}/>
      <Step mark="→" title="Siguiente paso" text={project.next_step || "Completar el Business GPS."}/>
    </section>
  );
}

function Step({done=false, mark, title, text}: {done?:boolean; mark:string; title:string; text:string}) {
  return (
    <div className={`step ${done ? "done" : ""}`}>
      <div className="stepMark">{mark}</div>
      <div><strong>{title}</strong><p>{text}</p></div>
    </div>
  );
}
