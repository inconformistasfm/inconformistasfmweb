/**
 * Centro de Control Inconformistas FM — API de publicación segura.
 * Desplegar como Cloudflare Worker. Configurar secrets:
 *   GH_TOKEN       GitHub token fine-grained: Contents (read/write) + Metadata (read)
 *   ADMIN_PASSWORD contraseña larga exclusiva del panel
 * Variables:
 *   GH_OWNER=inconformistasfm
 *   GH_REPO=inconformistasfmweb
 *   GH_BASE=main
 *   ALLOWED_ORIGIN=https://inconformistasfm.es
 */
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
function cors(req,env){const origin=req.headers.get('Origin')||'';const allowed=(env.ALLOWED_ORIGIN||'https://inconformistasfm.es').split(',').map(x=>x.trim());if(!allowed.includes(origin))return null;return {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Authorization','Access-Control-Max-Age':'86400','Vary':'Origin'};}
async function gh(env,path,options={}){const r=await fetch('https://api.github.com'+path,{...options,headers:{'Authorization':'Bearer '+env.GH_TOKEN,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json',...(options.headers||{})}});const body=await r.json().catch(()=>({}));if(!r.ok)throw new Error(body.message||('GitHub respondió '+r.status));return body;}
export default {async fetch(req,env){
 const headers=cors(req,env);if(!headers)return json({ok:false,error:'Origen no autorizado.'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return json({ok:false,error:'Método no permitido.'},405,headers);
 const auth=req.headers.get('Authorization')||'';if(!env.ADMIN_PASSWORD||auth!=='Bearer '+env.ADMIN_PASSWORD)return json({ok:false,error:'Contraseña incorrecta.'},401,headers);
 if(!env.GH_TOKEN)return json({ok:false,error:'Falta configurar GH_TOKEN en el Worker.'},503,headers);
 try{
  const body=await req.json();if(!body||!['Noticia','Programa'].includes(body.type)||!body.title||!String(body.title).trim())return json({ok:false,error:'Contenido incompleto.'},400,headers);
  const title=String(body.title).trim().slice(0,160),text=String(body.text||'').slice(0,12000),link=String(body.link||'');\n  if(body.image&&(!/^data:image\\/(png|jpeg|webp);base64,/i.test(body.image)||body.image.length>850000))return json({ok:false,error:'La imagen debe ser PNG, JPG o WebP y pesar menos de unos 600 KB.'},413,headers);
  if(link&&!/^https:\/\//i.test(link))return json({ok:false,error:'El enlace debe comenzar por https://'},400,headers);
  const owner=env.GH_OWNER||'inconformistasfm',repo=env.GH_REPO||'inconformistasfmweb',base=env.GH_BASE||'main';
  const baseRef=await gh(env,`/repos/${owner}/${repo}/git/ref/heads/${base}`);
  const stamp=new Date().toISOString().replace(/[-:.TZ]/g,'').slice(0,14);
  const slug=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,38)||'contenido';
  const branch=`pruebas/centro-control/${stamp}-${slug}`;
  await gh(env,`/repos/${owner}/${repo}/git/refs`,{method:'POST',body:JSON.stringify({ref:'refs/heads/'+branch,sha:baseRef.object.sha})});
  const payload={schema:1,type:body.type,title,date:String(body.date||''),category:String(body.category||''),text,link,main:!!body.main,createdAt:new Date().toISOString(),image:typeof body.image==='string'&&body.image.startsWith('data:image/')?body.image:null};
  const path=`contenido-gestor/${body.type==='Noticia'?'noticias':'programas'}/${stamp}-${slug}.json`;
  const encoded=btoa(unescape(encodeURIComponent(JSON.stringify(payload,null,2))));
  await gh(env,`/repos/${owner}/${repo}/contents/${path}`,{method:'PUT',body:JSON.stringify({message:'Centro de Control: propuesta '+title,content:encoded,branch})});
  return new Response(JSON.stringify({ok:true,branch,path,commitUrl:`https://github.com/${owner}/${repo}/tree/${branch}`,message:'Propuesta guardada en una rama nueva. main no se ha modificado.'}),{status:201,headers:{...headers,'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
 }catch(e){return new Response(JSON.stringify({ok:false,error:e.message||'Error al publicar.'}),{status:500,headers:{...headers,'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});}
}};
