import {aiSessionLimit} from './sense-ai-request.ts';
type Budget={count:number;lastCall:number};
type Role='guest'|'member';
const memory:Record<Role,Budget>={guest:{count:0,lastCall:0},member:{count:0,lastCall:0}};
const role=(member:boolean):Role=>member?'member':'guest';
const key=(r:Role)=>'gymflow.sense.preview-budget.v1.'+r;
// Soft local per-tab allowance. No account IDs, PII or workout state stored;
// provider quota/App Check remain the authoritative anti-abuse controls.
export function readBudget(member:boolean):Budget {
 const r=role(member),fallback=memory[r];let value=fallback;
 try{
  const raw=typeof sessionStorage!=='undefined'?sessionStorage.getItem(key(r)):null;
  if(raw){const parsed=JSON.parse(raw);if(Number.isInteger(parsed.count)&&parsed.count>=0&&Number.isFinite(parsed.lastCall)&&parsed.lastCall>=0)value={count:Math.min(aiSessionLimit(member),parsed.count),lastCall:Math.min(Date.now(),parsed.lastCall)}}
 }catch{}
 return {count:Math.max(fallback.count,value.count),lastCall:Math.max(fallback.lastCall,value.lastCall)};
}
export function reserveBudget(member:boolean):Budget {
 const r=role(member),prev=readBudget(member);
 const next={count:Math.min(aiSessionLimit(member),prev.count+1),lastCall:Date.now()};memory[r]=next;
 try{if(typeof sessionStorage!=='undefined')sessionStorage.setItem(key(r),JSON.stringify(next))}catch{}
 return next;
}
