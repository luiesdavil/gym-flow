// Actual logged sets, not planned sets. One row groups identical reps/weight.
export type JournalEntry={
 id:string;
 exercise:string;
 sets:number;
 reps:number;
 kg:number;
 taskId?:string;
};
export type Journal=Record<string,JournalEntry[]>;
type Draft={exercise:string;sets:string;reps:string;kg:string};
export type PersonalRecord={key:string;exercise:string;kg:number;reps:number;date:string};
const plain=(v:unknown):v is Record<string,unknown>=>{
 if(v===null||typeof v!=='object'||Array.isArray(v))return false;
 const proto=Object.getPrototypeOf(v);return proto===Object.prototype||proto===null;
};
export function isJournalDay(day:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
 const d=new Date(day+'T00:00:00Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===day;
}
const cleanName=(name:string)=>name.normalize('NFC').trim().replace(/\s+/g,' ');
/** Existing routine labels append " · 3 set × 10". Keep only the actual exercise. */
export function exerciseNameFromTask(title:string){
 return cleanName(title)
  .replace(/\s+·\s+(?=\d)[^·]*$/u,'')
  .replace(/\s+\d{1,3}\s*(?:sets?\s*)?[x×]\s*\d{1,4}(?:\s*[–-]\s*\d{1,4})?(?:\s*(?:reps?|mỗi bên|lần))?$/iu,'')
  .trim();
}
export function exerciseKey(name:string){
 return cleanName(exerciseNameFromTask(name)||name).normalize('NFKC').toLocaleLowerCase('vi');
}
const validWhole=(v:unknown,max:number):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=1&&v<=max;
const validKg=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1000&&Math.abs(Math.round(v*100)-v*100)<1e-6;
const validId=(v:unknown):v is string=>typeof v==='string'&&v.length>0&&v.length<=120&&v.trim()===v;
const validName=(v:unknown):v is string=>typeof v==='string'&&cleanName(v).length>=1&&cleanName(v).length<=100;
/** Only the absent field in old snapshots defaults to {}. Bad values must never overwrite backups. */
export function parseJournal(value:unknown):Journal{
 if(value===undefined)return {};
 if(!plain(value))throw Error('Invalid GymFlow journal');
 const result:Journal={},seen=new Set<string>();
 for(const [day,rows] of Object.entries(value)){
  if(!isJournalDay(day)||!Array.isArray(rows))throw Error('Invalid GymFlow journal day');
  const parsed:JournalEntry[]=rows.map(row=>{
   if(!plain(row)||!validId(row.id)||seen.has(row.id)||!validName(row.exercise)
    ||!validWhole(row.sets,100)||!validWhole(row.reps,1000)||!validKg(row.kg)
    ||(row.taskId!==undefined&&!validId(row.taskId)))throw Error('Invalid GymFlow journal entry');
   seen.add(row.id);
   return {id:row.id,exercise:cleanName(row.exercise),sets:row.sets,reps:row.reps,kg:row.kg,...(row.taskId!==undefined?{taskId:row.taskId}:{})};
  });
  if(parsed.length)result[day]=parsed;
 }
 return result;
}
export function validateJournalDraft(draft:Draft):{ok:true;entry:Omit<JournalEntry,'id'|'taskId'>}|{ok:false;error:string}{
 const exercise=cleanName(draft.exercise);
 if(!validName(exercise))return {ok:false,error:'Nhập tên bài tập (tối đa 100 ký tự).'};
 const whole=(v:string)=>/^\d+$/.test(v.trim())?Number(v.trim()):NaN;
 const sets=whole(draft.sets),reps=whole(draft.reps);
 const raw=draft.kg.trim().replace(',','.');
 const kg=/^\d+(?:\.\d{1,2})?$/.test(raw)?Number(raw):NaN;
 if(!validWhole(sets,100))return {ok:false,error:'Số set phải là số nguyên từ 1 đến 100.'};
 if(!validWhole(reps,1000))return {ok:false,error:'Số reps mỗi set phải là số nguyên từ 1 đến 1.000.'};
 if(!validKg(kg))return {ok:false,error:'Mức tạ phải từ 0 đến 1.000 kg (tối đa 2 chữ số thập phân).'};
 return {ok:true,entry:{exercise,sets,reps,kg}};
}
export function journalEntryId(){
 return 'j-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
}
export function saveJournalEntry(journal:Journal,day:string,entry:JournalEntry,edit=false):Journal{
 const rows=journal[day]??[],index=rows.findIndex(row=>row.id===entry.id);
 // A concurrent removal must not be silently undone by an old edit.
 if(edit&&index<0)return journal;
 if(!edit&&(index>=0||Object.values(journal).some(list=>list.some(row=>row.id===entry.id))))return journal;
 const next=index<0?[...rows,entry]:rows.map((row,i)=>i===index?entry:row);
 return {...journal,[day]:next};
}
export function removeJournalEntry(journal:Journal,day:string,id:string):Journal{
 const rows=journal[day];if(!rows?.some(row=>row.id===id))return journal;
 const next=rows.filter(row=>row.id!==id),result={...journal};
 if(next.length)result[day]=next;else delete result[day];
 return result;
}
/** Heaviest logged working weight; same-weight tie goes to reps, then most recent date.
 * For bodyweight-only exercises, show the highest reps in a set.
 */
export function personalRecords(journal:Journal):PersonalRecord[]{
 const byExercise=new Map<string,PersonalRecord>();
 for(const [date,rows] of Object.entries(journal)){
  for(const row of rows){
   const key=exerciseKey(row.exercise),old=byExercise.get(key);
   if(!old||row.kg>old.kg||(row.kg===old.kg&&(row.reps>old.reps||(row.reps===old.reps&&date>old.date)))){
    byExercise.set(key,{key,exercise:row.exercise,kg:row.kg,reps:row.reps,date});
   }
  }
 }
 return [...byExercise.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.exercise.localeCompare(b.exercise,'vi'));
}
export function journalDayStats(rows:JournalEntry[]){
 return rows.reduce((sum,row)=>({sets:sum.sets+row.sets,reps:sum.reps+row.sets*row.reps,volume:sum.volume+row.sets*row.reps*row.kg}),{sets:0,reps:0,volume:0});
}
