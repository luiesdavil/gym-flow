import type {WorkoutPlans,Routine} from './planner';
import type {Journal} from './journal';
import type {Profile} from './storage';

export type CloudData={plans:WorkoutPlans;profile:Profile;routines:Routine[];journal:Journal};
export type CloudBase={revision:number;data:CloudData};
export type Preference='local'|'remote';
export const same=(a:unknown,b:unknown)=>canonical(a)===canonical(b);
const has=(o:object,k:string)=>Object.prototype.hasOwnProperty.call(o,k);
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);

/** Three-way merge. Different IDs and fields merge independently; concurrent
 * changes to the same value are never silently resolved without a choice. */
export function mergeCloud(base:CloudData|null,local:CloudData,remote:CloudData,defaults:Profile,preference?:Preference){
 const conflicts:string[]=[];
 const pick=<T>(b:T|undefined,l:T|undefined,r:T|undefined,path:string):T|undefined=>{
  if(same(l,r))return l;
  if(same(l,b))return r;
  if(same(r,b))return l;
  conflicts.push(path);return preference==='remote'?r:l;
 };
 const rows=<T extends {id:string}>(b:T[],l:T[],r:T[],path:string,fieldwise=false):T[]=>{
  const by=(a:T[])=>new Map(a.map(x=>[x.id,x]));const bm=by(b),lm=by(l),rm=by(r);
  const ids=[...new Set([...r.map(x=>x.id),...l.map(x=>x.id),...b.map(x=>x.id)])];
  const out:T[]=[];
  for(const id of ids){
   const previous=bm.get(id),here=lm.get(id),there=rm.get(id);
   let value:T|undefined;
   if(fieldwise&&previous&&here&&there){
    const obj:Record<string,unknown>={};
    for(const k of new Set([...Object.keys(previous),...Object.keys(here),...Object.keys(there)])){
     const v=pick((previous as any)[k],(here as any)[k],(there as any)[k],path+'/'+id+'/'+k);
     if(v!==undefined)obj[k]=v;
    }
    value=obj as T;
   }else value=pick(previous,here,there,path+'/'+id);
   if(value!==undefined)out.push(value);
  }
  return out;
 };
 const days=<T extends {id:string}>(b:Record<string,T[]>,l:Record<string,T[]>,r:Record<string,T[]>,path:string,fieldwise=false)=>{
  const out:Record<string,T[]>={};
  for(const day of [...new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])].sort()){
   const merged=rows(has(b,day)?b[day]:[],has(l,day)?l[day]:[],has(r,day)?r[day]:[],path+'/'+day,fieldwise);
   if(merged.length)out[day]=merged;
  }
  return out;
 };
 // Keep both first-sync histories. Defaults are treated as unchanged profile fields.
 const profile={} as Profile;
 for(const k of ['name','goal','level','weekly'] as const)profile[k]=pick(base?.profile[k]??defaults[k],local.profile[k],remote.profile[k],'profile/'+k)??defaults[k];
 return {data:{plans:days(base?.plans??{},local.plans,remote.plans,'plans',true),profile,routines:rows(base?.routines??[],local.routines,remote.routines,'routines'),journal:days(base?.journal??{},local.journal,remote.journal,'journal')},conflicts};
}
/** Stable object key ordering prevents a needless Firestore write from JSON key order. */
export function canonical(value:unknown):string{
 const sort=(v:unknown):unknown=>Array.isArray(v)?v.map(sort):record(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sort(v[k])])):v;
 return JSON.stringify(sort(value));
}
export const cloudEqual=(a:CloudData,b:CloudData)=>canonical(a)===canonical(b);
export const encodedCloud=(data:CloudData)=>{
 const raw=canonical(data);let bytes=0;for(const ch of raw){const n=ch.codePointAt(0)!;bytes+=n<128?1:n<2048?2:n<65536?3:4;}
 if(bytes>850000)throw Error('gymflow/cloud-too-large');return raw;
};
