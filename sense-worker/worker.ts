import {APP_ID,MAX_BODY,MODEL,ORIGINS,requestPlan} from './contract.ts';
import {verifyAppCheck} from './appcheck.ts';
import {createPlanBlueprint} from '../sense-local-plan.ts';
import {modelMessages,responseStream} from './model.ts';
type Env={
 AI:{run:(model:string,input:Record<string,unknown>)=>Promise<unknown>};
 LIMIT:{limit:(input:{key:string})=>Promise<{success:boolean}>};
};
const allowed=(origin:string|null):origin is typeof ORIGINS[number]=>!!origin&&(ORIGINS as readonly string[]).includes(origin);
const headers=(origin:string|null)=>({'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff',...(allowed(origin)?{'Access-Control-Allow-Origin':origin}:{} )});
const error=(origin:string|null,status:number,code:string)=>Response.json({error:code},{status,headers:headers(origin)});
async function readBody(request:Request){
 const length=Number(request.headers.get('content-length')??'0');if(length>MAX_BODY||!request.body)throw Error('Request too large');
 const reader=request.body.getReader();const decoder=new TextDecoder();let bytes=0,body='';
 try{while(true){const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>MAX_BODY)throw Error('Request too large');body+=decoder.decode(value,{stream:true})}body+=decoder.decode();return JSON.parse(body)}
 finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
}
async function rateKey(ip:string){
 // No raw IP stored by our code. Daily salted pseudonymous key for local approximate Cloudflare limit.
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('gymflow-sense-v1:'+new Date().toISOString().slice(0,10)+':'+ip));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}
export async function handle(request:Request,env:Env,verify:(t:string)=>Promise<boolean>=verifyAppCheck):Promise<Response>{
 const origin=request.headers.get('Origin'),url=new URL(request.url);
 if(url.pathname==='/health'&&request.method==='GET')return Response.json({ok:true,provider:'mistral',version:1},{headers:headers(origin)});
 if(url.pathname!=='/v1/training')return error(origin,404,'NOT_FOUND');
 if(!allowed(origin))return error(origin,403,'ORIGIN');
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers(origin),'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, X-Firebase-AppCheck','Access-Control-Max-Age':'600'}});
 if(request.method!=='POST')return error(origin,405,'METHOD');
 if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return error(origin,415,'CONTENT_TYPE');
 const token=request.headers.get('X-Firebase-AppCheck')??'';
 if(!await verify(token))return error(origin,401,'APP_CHECK');
 let plan;try{plan=requestPlan(await readBody(request))}catch{return error(origin,400,'INVALID_PLAN')}
 try{
  const ip=request.headers.get('CF-Connecting-IP');if(!ip)return error(origin,403,'NO_NETWORK_ID');
  const limit=await env.LIMIT.limit({key:await rateKey(ip)});if(!limit.success)return error(origin,429,'LIMIT');
  const blueprint=createPlanBlueprint(plan);
  const input={messages:modelMessages(plan,blueprint),stream:true,max_tokens:420,temperature:0.15};
  const result=await env.AI.run(MODEL,input);
  if(!(result instanceof ReadableStream))return error(origin,503,'UNAVAILABLE');
  return new Response(responseStream(result as ReadableStream<Uint8Array>,blueprint),{headers:{...headers(origin),'Content-Type':'application/x-ndjson; charset=utf-8'}});
 }catch{return error(origin,503,'UNAVAILABLE')}
}
export default {fetch(request:Request,env:Env){return handle(request,env)}};
