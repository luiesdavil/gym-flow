export type Exercise={id:string;name:string;sets:string;reps:string};
export type Routine={id:string;name:string;days:Record<number,Exercise[]>};
export type WorkoutTask={id:string;title:string;done:boolean};
export type WorkoutPlans=Record<string,WorkoutTask[]>;
export const DAY_NAMES=['Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy','Chủ nhật'];
export const DAY_SHORT=['T2','T3','T4','T5','T6','T7','CN'];
const item=(name:string,sets='3',reps='8–12'):Exercise=>({id:name.toLowerCase().replace(/\W/g,'-'),name,sets,reps});
export const DEFAULT_ROUTINE:Routine={id:'starter-3',name:'Starter Split / 3 buổi',days:{
 0:[item('Goblet Squat'),item('Dumbbell Bench Press'),item('Seated Cable Row'),item('Plank','3','30 giây')],
 2:[item('Romanian Deadlift'),item('Lat Pulldown'),item('Dumbbell Shoulder Press'),item('Dead Bug','3','10 mỗi bên')],
 4:[item('Leg Press'),item('Incline Dumbbell Press'),item('Dumbbell Row'),item('Farmer Carry','3','30 giây')]
}};
export const TEMPLATES:Routine[]=[DEFAULT_ROUTINE,
 {id:'ppl-3',name:'Push / Pull / Legs',days:{
 0:[item('Bench Press'),item('Incline Dumbbell Press'),item('Lateral Raise'),item('Triceps Pushdown')],
 2:[item('Lat Pulldown'),item('Seated Cable Row'),item('Face Pull'),item('Dumbbell Curl')],
 4:[item('Squat'),item('Romanian Deadlift'),item('Leg Curl'),item('Calf Raise')]}},
 {id:'home-3',name:'Tập tại nhà / 3 buổi',days:{
 0:[item('Bodyweight Squat','3','10'),item('Incline Push-up','3','8'),item('Plank','3','20 giây')],
 2:[item('Glute Bridge','3','12'),item('Bird Dog','3','8 mỗi bên'),item('Dead Bug','3','8 mỗi bên')],
 4:[item('Reverse Lunge','3','8 mỗi bên'),item('Wall Push-up','3','10'),item('Side Plank','2','20 giây mỗi bên')]}},
 {id:'upper-lower',name:'Upper / Lower / 4 buổi',days:{
 0:[item('Bench Press'),item('Lat Pulldown'),item('Overhead Press')],1:[item('Goblet Squat'),item('Leg Curl'),item('Calf Raise')],3:[item('Dumbbell Press'),item('Cable Row'),item('Lateral Raise')],4:[item('Leg Press'),item('Romanian Deadlift'),item('Plank','3','30 giây')]}}
];
export const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
export const dateKey=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function dateAt(start:Date,n:number){return new Date(start.getFullYear(),start.getMonth(),start.getDate()+n,12)}
export function cloneRoutine(routine:Routine):Routine{return {id:routine.id,name:routine.name,days:Object.fromEntries(Object.entries(routine.days).map(([day,exercises])=>[day,exercises.map(e=>({...e,id:uid()}))]))}}
export function routineStats(routine:Routine){const groups=Object.values(routine.days);return {sessions:groups.filter(arr=>arr.length>0).length,exercises:groups.reduce((sum,arr)=>sum+arr.length,0)}}
export function exerciseLabel(e:Exercise){const sets=e.sets.trim(),reps=e.reps.trim();return e.name.trim()+(sets||reps?` · ${sets?sets+' set':''}${sets&&reps?' × ':''}${reps}`:'')}
export function applyRoutine(previous:WorkoutPlans,routine:Routine,start:Date):{plans:WorkoutPlans;added:number;firstDay:string|null}{
 const next={...previous};let added=0;let firstDay:string|null=null;
 for(let index=0;index<7;index++){const exercises=routine.days[index]??[];if(!exercises.length)continue;
 const k=dateKey(dateAt(start,index));firstDay??=k;const existing=next[k]??[],labels=new Set(existing.map(task=>task.title.trim().toLowerCase()));
 const fresh:WorkoutTask[]=[];for(const exercise of exercises){const title=exerciseLabel(exercise);const identity=title.toLowerCase();if(!exercise.name.trim()||labels.has(identity))continue;labels.add(identity);fresh.push({id:uid(),title,done:false})}
 if(fresh.length){next[k]=[...existing,...fresh];added+=fresh.length}
 }
 return {plans:next,added,firstDay};
}
export function formatWeekRange(start:Date):string{
 const end=dateAt(start,6);
 const short=(d:Date)=>`${d.getDate()}/${d.getMonth()+1}`;
 return start.getFullYear()===end.getFullYear()?`${short(start)} – ${short(end)}, ${start.getFullYear()}`:`${short(start)}/${start.getFullYear()} – ${short(end)}/${end.getFullYear()}`;
}
/** Read-only dashboard summary for today and today's calendar week, independent of planner selection. */
export function summarizeDashboard(plans:WorkoutPlans,now:Date){
 const start=dateAt(now,-((now.getDay()+6)%7));
 const days=Array.from({length:7},(_,i)=>plans[dateKey(dateAt(start,i))]??[]);
 const weekly=days.flat(),completed=weekly.filter(t=>t.done).length;
 const today=plans[dateKey(now)]??[];
 return {today,todayDone:today.filter(t=>t.done).length,weeklyTotal:weekly.length,weeklyDone:completed,rate:weekly.length?Math.round(completed/weekly.length*100):0,daysActive:days.filter(tasks=>tasks.some(t=>t.done)).length};
}
/** A bounded repeat of a weekly routine; existing rows and completion flags stay intact. */
export function applyRoutineWeeks(previous:WorkoutPlans,routine:Routine,start:Date,weeks:1|4){
 let plans=previous,added=0,firstDay:string|null=null;
 for(let i=0;i<weeks;i++){const result=applyRoutine(plans,routine,dateAt(start,i*7));plans=result.plans;added+=result.added;firstDay??=result.firstDay;}
 const requested=Object.values(routine.days).reduce((n,exercises)=>n+exercises.filter(e=>e.name.trim()).length,0)*weeks;
 return {plans,added,skipped:requested-added,firstDay};
}
export function restoreTask(plans:WorkoutPlans,day:string,task:WorkoutTask,index:number):WorkoutPlans{
 const list=plans[day]??[];if(list.some(t=>t.id===task.id))return plans;
 const updated=[...list];updated.splice(Math.min(Math.max(index,0),updated.length),0,task);
 return {...plans,[day]:updated};
}
