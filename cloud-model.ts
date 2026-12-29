import type {WorkoutPlans,Routine} from './planner';
import type {Journal} from './journal';
import type {Profile} from './storage';

export type CloudData={plans:WorkoutPlans;profile:Profile;routines:Routine[];journal:Journal};
// data is always the acknowledged server snapshot. comparison exists only
// while a conflict discovered after a transaction is waiting for user choice.
export type CloudBase={revision:number;data:CloudData;comparison?:CloudData};
export const requiresConflictChoice=(base:CloudBase|null)=>base?.comparison!==undefined;
export const comparisonBase=(base:CloudBase|null)=>base?.comparison??base?.data??null;
export type Preference='local'|'remote';
export const same=(a:unknown,b:unknown)=>canonical(a)===canonical(b);
const has=(o:object,k:string)=>Object.prototype.hasOwnProperty.call(o,k);
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);

/** Three-way merge. Different IDs and fields merge independently; concurrent
 * changes to the same value are never silently resolved without a choice. */
export function mergeCloud(base:CloudData|null,local:CloudData,remote:CloudData,defaults:Profile,preference?:Preference){
 const conflicts:string[]=[];
 type Pair<T>={value:T;comparison:T};
 const pick=<T>(b:T|undefined,l:T|undefined,r:T|undefined,path:string):Pair<T|undefined>=>{
  if(same(l,r))return {value:l,comparison:r};
  if(same(l,b))return {value:r,comparison:r};
  if(same(r,b))return {value:l,comparison:r};
  conflicts.push(path);return {value:preference==='remote'?r:l,comparison:b};
 };
 const rows=<T extends {id:string}>(b:T[],l:T[],r:T[],path:string,fieldwise=false):Pair<T[]>=>{
  const by=(a:T[])=>new Map(a.map(x=>[x.id,x]));const bm=by(b),lm=by(l),rm=by(r);
  const ids=[...new Set([...r.map(x=>x.id),...l.map(x=>x.id),...b.map(x=>x.id)])];
  const out:T[]=[],comparison:T[]=[];
  for(const id of ids){
   const previous=bm.get(id),here=lm.get(id),there=rm.get(id);
   let pair:Pair<T|undefined>;
   if(fieldwise&&previous&&here&&there){
    const obj:Record<string,unknown>={},prior:Record<string,unknown>={};
    for(const k of new Set([...Object.keys(previous),...Object.keys(here),...Object.keys(there)])){
     const v=pick((previous as any)[k],(here as any)[k],(there as any)[k],path+'/'+id+'/'+k);
     if(v.value!==undefined)obj[k]=v.value;
     if(v.comparison!==undefined)prior[k]=v.comparison;
    }
    pair={value:obj as T,comparison:prior as T};
   }else pair=pick(previous,here,there,path+'/'+id);
   if(pair.value!==undefined)out.push(pair.value);
   if(pair.comparison!==undefined)comparison.push(pair.comparison);
  }
  return {value:out,comparison};
 };
 const days=<T extends {id:string}>(b:Record<string,T[]>,l:Record<string,T[]>,r:Record<string,T[]>,path:string,fieldwise=false):Pair<Record<string,T[]>>=>{
  const out:Record<string,T[]>={},comparison:Record<string,T[]>={};
  for(const day of [...new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])].sort()){
   const merged=rows(has(b,day)?b[day]:[],has(l,day)?l[day]:[],has(r,day)?r[day]:[],path+'/'+day,fieldwise);
   if(merged.value.length)out[day]=merged.value;
   if(merged.comparison.length)comparison[day]=merged.comparison;
  }
  return {value:out,comparison};
 };
 // Keep both first-sync histories. Defaults are treated as unchanged profile fields.
 const profile={} as Profile,profileComparison={} as Profile;
 for(const k of ['name','goal','level','weekly'] as const){
  const field=pick(base?.profile[k]??defaults[k],local.profile[k],remote.profile[k],'profile/'+k);
  profile[k]=field.value??defaults[k];profileComparison[k]=field.comparison??defaults[k];
 }
 const plans=days(base?.plans??{},local.plans,remote.plans,'plans',true);
 const routines=rows(base?.routines??[],local.routines,remote.routines,'routines');
 const journal=days(base?.journal??{},local.journal,remote.journal,'journal');
 return {data:{plans:plans.value,profile,routines:routines.value,journal:journal.value},conflicts,
  comparison:{plans:plans.comparison,profile:profileComparison,routines:routines.comparison,journal:journal.comparison}};
}
/** Preserve conflict paths from edits made after the request was captured.
 * The local draft includes the remote's independent changes, but the comparison
 * snapshot keeps the common ancestor only on conflicted paths. This avoids
 * losing a competing value or manufacturing a conflict for a previously
 * acknowledged, non-conflicting field after reload. */
export function rebaseAfterSync(captured:CloudData,latest:CloudData,serverBase:CloudBase,defaults:Profile){
 const rebased=mergeCloud(captured,latest,serverBase.data,defaults,'local');
 const base:CloudBase={revision:serverBase.revision,data:serverBase.data,...(rebased.conflicts.length?{comparison:rebased.comparison}:{})};
 return {data:rebased.data,base,conflicts:rebased.conflicts};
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
