"use client";
import {useState} from "react";
import {supabase} from "@/lib/supabase";
import type {Decision,Project} from "@/lib/types";
export default function DecisionsPanel({project,decisions,onChange}:{project:Project;decisions:Decision[];onChange:(d:Decision[])=>void}){
 const [title,setTitle]=useState("");const [decision,setDecision]=useState("");const [next,setNext]=useState("");
 async function add(){if(!title.trim()||!decision.trim())return;const {data,error}=await supabase.from("decisions").insert({project_id:project.id,user_id:project.user_id,title,decision,next_step:next,source:"manual"}).select().single();if(!error&&data){onChange([data as Decision,...decisions]);setTitle("");setDecision("");setNext("")}}
 return <div className="grid grid2"><section className="card"><div className="kicker">Memoria estratégica</div><h2>Registra una decisión.</h2><div className="field"><label>Título</label><input className="input" value={title} onChange={e=>setTitle(e.target.value)}/></div><div className="field"><label>Decisión</label><textarea className="textarea" value={decision} onChange={e=>setDecision(e.target.value)}/></div><div className="field"><label>Siguiente paso</label><input className="input" value={next} onChange={e=>setNext(e.target.value)}/></div><div className="btnRow"><button className="btn btnPrimary" onClick={add}>Guardar decisión</button></div></section><section className="card"><h3>Historial</h3>{decisions.length===0?<p className="muted">Todavía no hay decisiones.</p>:decisions.map(d=><div className="step" key={d.id}><div className="stepMark">{d.source==="gps"?"AI":"D"}</div><div><strong>{d.title}</strong><p>{d.decision}</p>{d.next_step&&<p><b>Siguiente:</b> {d.next_step}</p>}</div></div>)}</section></div>
}
