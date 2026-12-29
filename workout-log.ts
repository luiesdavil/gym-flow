import {exerciseKey,personalRecords,type Journal,type JournalEntry,type PersonalRecord} from './journal.ts';

export type LogGroup={key:string;exercise:string;rows:JournalEntry[];sets:number};
export function groupJournalRows(rows:JournalEntry[]):LogGroup[]{
 const groups=new Map<string,LogGroup>();
 for(const row of rows){
  const key=exerciseKey(row.exercise),existing=groups.get(key);
  if(existing){existing.rows.push(row);existing.sets+=row.sets}
  else groups.set(key,{key,exercise:row.exercise,rows:[row],sets:row.sets});
 }
 return [...groups.values()];
}
// Equal performances are not new records; the saved PR list may still prefer the newer date.
export function improvesRecord(entry:Pick<JournalEntry,'kg'|'reps'>,old?:Pick<PersonalRecord,'kg'|'reps'>){
 return !old||entry.kg>old.kg||(entry.kg===old.kg&&entry.reps>old.reps);
}
export function dayRecordCount(journal:Journal,day:string){
 const earlier=Object.fromEntries(Object.entries(journal).filter(([date])=>date<day));
 const previous=new Map(personalRecords(earlier).map(row=>[row.key,row]));
 return personalRecords({[day]:journal[day]??[]}).filter(row=>improvesRecord(row,previous.get(row.key))).length;
}
export function exerciseTrend(journal:Journal,key:string,through:string){
 const all=Object.entries(journal).filter(([date])=>date<=through).sort(([a],[b])=>a.localeCompare(b))
  .map(([date,rows])=>({date,rows:rows.filter(row=>exerciseKey(row.exercise)===key)})).filter(d=>d.rows.length);
 const weighted=all.some(d=>d.rows.some(row=>row.kg>0));
 const points=all.slice(-7).map(d=>({date:d.date,value:Math.max(...d.rows.map(row=>weighted?row.kg:row.reps))}));
 return {unit:weighted?'kg':'reps',points};
}
