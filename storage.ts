import type {WorkoutPlans,Routine} from './planner';
import {parseJournal,isJournalDay,type Journal} from './journal.ts';
import type {CloudBase,CloudData} from './cloud-model';
export type Profile={name:string;goal:string;level:string;weekly:string};
export type Snapshot={plans:WorkoutPlans;cart:Record<string,number>;profile:Profile;routines:Routine[];journal:Journal;cloudBase:CloudBase|null};
type Storage={getItem:(key:string)=>Promise<string|null>;setItem:(key:string,value:string)=>Promise<void>;removeItem:(key:string)=>Promise<void>};
const object=(v:unknown):v is Record<string,any>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export function decodeSnapshot(raw:string|null,defaults:Profile):Snapshot{
 const data=raw===null?{}:JSON.parse(raw);
 if(!object(data))throw Error('Invalid GymFlow snapshot');
 const {plans={},cart={},profile={},routines=[],journal,cloudBase}=data;
 if(!object(plans)||Object.entries(plans).some(([day,rows])=>!isJournalDay(day)||!Array.isArray(rows)||rows.some(t=>!object(t)||typeof t.id!=='string'||!t.id||typeof t.title!=='string'||typeof t.done!=='boolean')||new Set(rows.map(t=>t.id)).size!==rows.length))throw Error('Invalid workout data');
 if(!object(cart)||Object.values(cart).some(q=>!Number.isInteger(q)||q<0))throw Error('Invalid cart data');
 if(!object(profile)||Object.values(profile).some(v=>typeof v!=='string'))throw Error('Invalid profile data');
 if(!Array.isArray(routines)||routines.some(r=>!object(r)||typeof r.id!=='string'||typeof r.name!=='string'||!object(r.days)||Object.values(r.days).some(list=>!Array.isArray(list)||list.some(e=>!object(e)||['id','name','sets','reps'].some(k=>typeof e[k]!=='string')))))throw Error('Invalid routine data');
 const parsedJournal=parseJournal(journal);
 let parsedBase:CloudBase|null=null;
 if(cloudBase!==undefined&&cloudBase!==null){
  if(!object(cloudBase)||!Number.isSafeInteger(cloudBase.revision)||cloudBase.revision<1||!object(cloudBase.data))throw Error('Invalid cloud sync base');
  parsedBase={revision:cloudBase.revision,data:decodeCloud(cloudBase.data,defaults),...(cloudBase.comparison!==undefined?{comparison:decodeCloud(cloudBase.comparison,defaults)}:{})};
 }
 return {plans,cart,profile:{...defaults,...profile},routines,journal:parsedJournal,cloudBase:parsedBase};
}
export function decodeCloud(value:unknown,defaults:Profile):CloudData{
 if(!object(value)||!['plans','profile','routines','journal'].every(k=>Object.prototype.hasOwnProperty.call(value,k))||Object.keys(value).some(k=>!['plans','profile','routines','journal'].includes(k)))throw Error('Invalid cloud data');
 const data=decodeSnapshot(JSON.stringify(value),defaults);
 if(!object(value.profile)||Object.keys(value.profile).length!==4||!['name','goal','level','weekly'].every(k=>typeof (value.profile as any)?.[k]==='string'))throw Error('Invalid cloud profile');
 return {plans:data.plans,profile:data.profile,routines:data.routines,journal:data.journal};
}
/** Read failures and malformed data reject; the caller must never save a fallback over them. */
export async function loadSnapshot(store:Storage,key:string,defaults:Profile,allowLegacy=true){
 const current=await store.getItem(key);
 if(current!==null)return decodeSnapshot(current,defaults);
 if(!allowLegacy)return decodeSnapshot(null,defaults);
 const legacy=await store.getItem('gymflow.v1');
 const parsed=decodeSnapshot(legacy,defaults);
 if(legacy!==null){await store.setItem(key,legacy);await store.removeItem('gymflow.v1');}
 return parsed;
}
