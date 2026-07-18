import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
export async function GET(req:NextRequest){
 const auth=req.headers.get("authorization");if(!auth?.startsWith("Bearer "))return NextResponse.json({error:"No autorizado"},{status:401});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;if(!url||!key)return NextResponse.json({error:"Configuración incompleta"},{status:500});
 const token=auth.slice(7);const sb=createClient(url,key,{global:{headers:{Authorization:`Bearer ${token}`}},auth:{persistSession:false}});
 const {data:u}=await sb.auth.getUser(token);if(!u.user)return NextResponse.json({error:"Sesión vencida"},{status:401});
 const {data}=await sb.from("ai_usage").select("input_tokens,output_tokens,total_tokens").eq("user_id",u.user.id);const rows=data||[];
 return NextResponse.json({requests:rows.length,input_tokens:rows.reduce((a,x)=>a+(x.input_tokens||0),0),output_tokens:rows.reduce((a,x)=>a+(x.output_tokens||0),0),total_tokens:rows.reduce((a,x)=>a+(x.total_tokens||0),0)});
}
